import UIKit
import Photos
import Capacitor

final class PozBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        super.capacitorDidLoad()
        bridge?.registerPluginInstance(PozPhotoExport())
        bridge?.registerPluginInstance(PozStoreKit())
    }
}

@objc(PozPhotoExport)
public final class PozPhotoExport: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PozPhotoExport"
    public let jsName = "PozPhotoExport"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "requestAddPermission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "save", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "share", returnType: CAPPluginReturnPromise)
    ]

    private func photoData(_ call: CAPPluginCall) -> Data? {
        guard let source = call.getString("dataUrl"),
              source.hasPrefix("data:image/jpeg;base64,"),
              let comma = source.firstIndex(of: ","),
              let data = Data(base64Encoded: String(source[source.index(after: comma)...])),
              !data.isEmpty else {
            call.reject("Invalid JPEG image", "INVALID_IMAGE")
            return nil
        }
        return data
    }

    private func canAdd(_ status: PHAuthorizationStatus) -> Bool {
        status == .authorized || status == .limited
    }

    @objc func requestAddPermission(_ call: CAPPluginCall) {
        PHPhotoLibrary.requestAuthorization(for: .addOnly) { status in
            call.resolve(["granted": self.canAdd(status)])
        }
    }

    @objc func save(_ call: CAPPluginCall) {
        guard let data = photoData(call) else { return }
        let finish: (PHAuthorizationStatus) -> Void = { status in
            guard self.canAdd(status) else {
                call.reject("Photo library add access was not granted", "PHOTO_PERMISSION")
                return
            }

            PHPhotoLibrary.shared().performChanges({
                let asset = PHAssetCreationRequest.forAsset()
                asset.addResource(with: .photo, data: data, options: nil)
            }, completionHandler: { success, error in
                if success { call.resolve() }
                else { call.reject("Photo could not be saved", "SAVE_FAILED", error) }
            })
        }
        if call.getBool("allowPrompt", true) {
            PHPhotoLibrary.requestAuthorization(for: .addOnly, handler: finish)
        } else {
            finish(PHPhotoLibrary.authorizationStatus(for: .addOnly))
        }
    }

    @objc func share(_ call: CAPPluginCall) {
        guard let data = photoData(call) else { return }
        DispatchQueue.main.async { [weak self] in
            guard let presenter = self?.bridge?.viewController,
                  let source = presenter.viewIfLoaded,
                  source.window != nil,
                  presenter.presentedViewController == nil else {
                call.reject("Sharing is currently unavailable", "SHARE_UNAVAILABLE")
                return
            }
            let folder = FileManager.default.temporaryDirectory
                .appendingPathComponent(UUID().uuidString, isDirectory: true)
            let requested = call.getString("filename") ?? "Pozora.jpg"
            let cleaned = requested.unicodeScalars.map {
                CharacterSet.alphanumerics.contains($0) || "._-".unicodeScalars.contains($0) ? String($0) : "_"
            }.joined()
            let name = cleaned.lowercased().hasSuffix(".jpg") ? cleaned : "Pozora.jpg"
            let file = folder.appendingPathComponent(name, isDirectory: false)
            do {
                try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
                try data.write(to: file, options: .atomic)
            } catch {
                try? FileManager.default.removeItem(at: folder)
                call.reject("Photo could not be prepared for sharing", "SHARE_FAILED", error)
                return
            }

            let sheet = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            if let popover = sheet.popoverPresentationController {
                popover.sourceView = source
                popover.sourceRect = CGRect(x: source.bounds.midX, y: source.bounds.midY, width: 1, height: 1)
                popover.permittedArrowDirections = []
            }
            sheet.completionWithItemsHandler = { _, completed, _, error in
                try? FileManager.default.removeItem(at: folder)
                if let error = error { call.reject("Photo could not be shared", "SHARE_FAILED", error) }
                else { call.resolve(["completed": completed]) }
            }
            presenter.present(sheet, animated: true)
        }
    }
}
