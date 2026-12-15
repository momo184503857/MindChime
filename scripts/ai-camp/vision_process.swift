import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
guard args.count >= 4 else {
    fputs("Usage:\n  swift vision_process.swift ocr <input_dir> <output_json>\n  swift vision_process.swift deskew <input_dir> <output_dir> [file1 file2 ...]\n", stderr)
    exit(1)
}

let mode = args[1]

func computeDHash(cgImage: CGImage) -> String {
    let w = 9, h = 8
    let colorSpace = CGColorSpaceCreateDeviceGray()
    var pixels = [UInt8](repeating: 0, count: w * h)
    guard let ctx = CGContext(
        data: &pixels, width: w, height: h,
        bitsPerComponent: 8, bytesPerRow: w,
        space: colorSpace, bitmapInfo: 0
    ) else { return "" }
    ctx.interpolationQuality = .low
    ctx.draw(cgImage, in: CGRect(x: 0, y: 0, width: w, height: h))
    var bits: UInt64 = 0
    for y in 0..<h {
        for x in 0..<(w - 1) {
            bits <<= 1
            if pixels[y * w + x] > pixels[y * w + x + 1] {
                bits |= 1
            }
        }
    }
    return String(format: "%016llx", bits)
}

func recognizeText(cgImage: CGImage) -> [String] {
    var lines: [String] = []
    let request = VNRecognizeTextRequest { req, _ in
        guard let obs = req.results as? [VNRecognizedTextObservation] else { return }
        for o in obs {
            if let top = o.topCandidates(1).first {
                let s = top.string.trimmingCharacters(in: .whitespacesAndNewlines)
                if !s.isEmpty { lines.append(s) }
            }
        }
    }
    request.recognitionLevel = .accurate
    request.recognitionLanguages = ["zh-Hans", "en-US"]
    request.usesLanguageCorrection = true
    let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
    try? handler.perform([request])
    return lines
}

func deskewImage(url: URL, dstUrl: URL) -> (Bool, Double) {
    guard let ciImage = CIImage(contentsOf: url) else { return (false, 0) }
    let extent = ciImage.extent
    let ctx = CIContext(options: [.useSoftwareRenderer: false])
    guard let cgImage = ctx.createCGImage(ciImage, from: extent) else { return (false, 0) }

    var bestRect: VNRectangleObservation? = nil
    var bestScore: Double = 0

    let req = VNDetectRectanglesRequest { request, _ in
        guard let results = request.results as? [VNRectangleObservation] else { return }
        for r in results {
            let area = Double(r.boundingBox.width * r.boundingBox.height)
            let aspect = Double(r.boundingBox.width / max(r.boundingBox.height, 0.001))
            // Prefer large landscape rectangles (projection screens)
            let score = area * (aspect >= 1.1 && aspect <= 2.4 ? 1.5 : 0.7) * Double(r.confidence)
            if area >= 0.14 && score > bestScore {
                bestScore = score
                bestRect = r
            }
        }
    }
    req.minimumAspectRatio = 0.35
    req.maximumAspectRatio = 0.90
    req.minimumSize = 0.25
    req.quadratureTolerance = 38.0
    req.minimumConfidence = 0.4
    req.maximumObservations = 6

    let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
    try? handler.perform([req])

    var outputCI: CIImage
    var corrected = false
    var areaRatio = 0.0

    if let r = bestRect {
        let w = extent.width
        let h = extent.height
        let tl = CIVector(x: r.topLeft.x * w, y: r.topLeft.y * h)
        let tr = CIVector(x: r.topRight.x * w, y: r.topRight.y * h)
        let bl = CIVector(x: r.bottomLeft.x * w, y: r.bottomLeft.y * h)
        let br = CIVector(x: r.bottomRight.x * w, y: r.bottomRight.y * h)
        if let filter = CIFilter(name: "CIPerspectiveCorrection") {
            filter.setValue(ciImage, forKey: kCIInputImageKey)
            filter.setValue(tl, forKey: "inputTopLeft")
            filter.setValue(tr, forKey: "inputTopRight")
            filter.setValue(bl, forKey: "inputBottomLeft")
            filter.setValue(br, forKey: "inputBottomRight")
            if let warped = filter.outputImage, warped.extent.width > 100, warped.extent.height > 60 {
                outputCI = warped
                corrected = true
                areaRatio = Double(r.boundingBox.width * r.boundingBox.height)
            } else {
                outputCI = ciImage
            }
        } else {
            outputCI = ciImage
        }
    } else {
        // Fallback: center 16:9 crop
        let targetH = min(extent.height, extent.width * 9.0 / 16.0)
        let targetW = targetH * 16.0 / 9.0
        let cropRect = CGRect(
            x: extent.origin.x + (extent.width - targetW) / 2.0,
            y: extent.origin.y + (extent.height - targetH) / 2.0,
            width: targetW,
            height: targetH
        )
        outputCI = ciImage.cropped(to: cropRect)
    }

    // Normalize to 1920x1080 (16:9)
    let outW: CGFloat = 1920
    let outH: CGFloat = 1080
    let srcRect = outputCI.extent
    let scaleX = outW / srcRect.width
    let scaleY = outH / srcRect.height
    let translated = outputCI.transformed(by: CGAffineTransform(translationX: -srcRect.origin.x, y: -srcRect.origin.y))
    let scaled = translated.transformed(by: CGAffineTransform(scaleX: scaleX, y: scaleY))
    let finalRect = CGRect(x: 0, y: 0, width: outW, height: outH)

    guard let outCG = ctx.createCGImage(scaled, from: finalRect) else { return (false, areaRatio) }
    let rep = NSBitmapImageRep(cgImage: outCG)
    guard let jpegData = rep.representation(using: .jpeg, properties: [.compressionFactor: 0.84]) else { return (false, areaRatio) }
    do {
        try jpegData.write(to: dstUrl)
        return (corrected, areaRatio)
    } catch {
        return (false, areaRatio)
    }
}

if mode == "ocr" {
    let inputDir = URL(fileURLWithPath: args[2])
    let outputJson = URL(fileURLWithPath: args[3])
    let fm = FileManager.default
    let files = (try? fm.contentsOfDirectory(at: inputDir, includingPropertiesForKeys: nil))?
        .filter { $0.pathExtension.lowercased() == "jpg" || $0.pathExtension.lowercased() == "jpeg" }
        .sorted { $0.lastPathComponent < $1.lastPathComponent } ?? []

    var results: [[String: Any]] = []
    for (idx, file) in files.enumerated() {
        autoreleasepool {
            guard let img = NSImage(contentsOf: file),
                  let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return }
            let lines = recognizeText(cgImage: cg)
            let hash = computeDHash(cgImage: cg)
            results.append([
                "file": file.lastPathComponent,
                "width": cg.width,
                "height": cg.height,
                "dhash": hash,
                "lines": lines,
                "text": lines.joined(separator: " | ")
            ])
            if (idx + 1) % 10 == 0 || idx + 1 == files.count {
                fputs("OCR \(idx + 1)/\(files.count)\n", stderr)
            }
        }
    }
    let data = try JSONSerialization.data(withJSONObject: results, options: [.prettyPrinted, .sortedKeys])
    try data.write(to: outputJson)
    print("Wrote \(results.count) OCR records to \(outputJson.path)")
} else if mode == "deskew" {
    let inputDir = URL(fileURLWithPath: args[2])
    let outputDir = URL(fileURLWithPath: args[3])
    let fm = FileManager.default
    try? fm.createDirectory(at: outputDir, withIntermediateDirectories: true)
    let targetNames = args.count > 4 ? Array(args[4...]) : ((try? fm.contentsOfDirectory(atPath: inputDir.path))?.filter { $0.lowercased().hasSuffix(".jpg") }.sorted() ?? [])

    var report: [[String: Any]] = []
    for name in targetNames {
        autoreleasepool {
            let src = inputDir.appendingPathComponent(name)
            let dst = outputDir.appendingPathComponent(name)
            let (ok, area) = deskewImage(url: src, dstUrl: dst)
            report.append(["file": name, "corrected": ok, "area": round(area * 1000) / 1000])
            print("\(name): corrected=\(ok) area=\(String(format: "%.3f", area))")
        }
    }
    let reportUrl = outputDir.appendingPathComponent("deskew-report.json")
    let data = try JSONSerialization.data(withJSONObject: report, options: [.prettyPrinted])
    try data.write(to: reportUrl)
}
