import Foundation
import Capacitor
import StoreKit
import UIKit

@objc(PozStoreKit)
public class PozStoreKit: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "PozStoreKit"
    public let jsName = "PozStoreKit"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getProducts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restorePurchases", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getCurrentEntitlement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openSubscriptionManagement", returnType: CAPPluginReturnPromise)
    ]

    private let ids: Set<String> = ["app.poz.camera.premium.monthly", "app.poz.camera.premium.yearly"]
    private var transactionUpdates: Task<Void, Never>?

    public override func load() {
        transactionUpdates = Task { [weak self] in
            for await update in StoreKit.Transaction.updates {
                guard let self, case .verified(let transaction) = update,
                      self.ids.contains(transaction.productID) else { continue }
                await transaction.finish()
                let entitlement = await self.currentEntitlement()
                await MainActor.run { self.notifyListeners("entitlementChanged", data: entitlement) }
            }
        }
    }

    deinit { transactionUpdates?.cancel() }

    private func entitlement(for transaction: StoreKit.Transaction) -> [String: Any] {
        var value: [String: Any] = [
            "isPremium": true, "platform": "ios", "productId": transaction.productID
        ]
        if let expirationDate = transaction.expirationDate {
            value["expiresAt"] = expirationDate.timeIntervalSince1970 * 1000
        }
        return value
    }

    private func currentEntitlement() async -> [String: Any] {
        var active: StoreKit.Transaction?
        for await result in StoreKit.Transaction.currentEntitlements {
            guard case .verified(let transaction) = result,
                  ids.contains(transaction.productID), transaction.revocationDate == nil,
                  !transaction.isUpgraded, let expires = transaction.expirationDate, expires > Date() else { continue }
            if active == nil || expires > (active?.expirationDate ?? .distantPast) { active = transaction }
        }
        if let active { return entitlement(for: active) }
        return ["isPremium": false, "platform": "ios"]
    }

    @objc func getProducts(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                let products = try await Product.products(for: ids)
                var list: [[String: Any]] = []
                for product in products {
                    var trial = false
                    if let subscription = product.subscription,
                       let offer = subscription.introductoryOffer,
                       offer.paymentMode == .freeTrial, offer.period.unit == .day,
                       offer.period.value == 3, offer.periodCount == 1 {
                        trial = await subscription.isEligibleForIntroOffer
                    }
                    list.append(["sku": product.id, "priceDisplay": product.displayPrice,
                                 "trialEligible": trial])
                }
                call.resolve(["products": list])
            } catch {
                call.reject("StoreKit could not load the subscription products.")
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        guard let productId = call.getString("productId"), ids.contains(productId) else {
            call.resolve(["status": "error"])
            return
        }
        Task { @MainActor in
            do {
                guard let product = try await Product.products(for: [productId]).first else {
                    call.resolve(["status": "error"])
                    return
                }
                switch try await product.purchase() {
                case .success(.verified(let transaction)):
                    let active = await currentEntitlement()
                    await transaction.finish()
                    guard active["isPremium"] as? Bool == true else {
                        call.resolve(["status": "error"])
                        return
                    }
                    call.resolve(["status": "purchased", "entitlement": active])
                case .success(.unverified(_, _)):
                    call.resolve(["status": "error"])
                case .pending:
                    call.resolve(["status": "pending"])
                case .userCancelled:
                    call.resolve(["status": "cancelled"])
                @unknown default:
                    call.resolve(["status": "error"])
                }
            } catch {
                call.resolve(["status": "error"])
            }
        }
    }

    @objc func restorePurchases(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                try await AppStore.sync()
                let active = await currentEntitlement()
                call.resolve(["status": active["isPremium"] as? Bool == true ? "restored" : "none_found",
                              "entitlement": active])
            } catch {
                call.resolve(["status": "error"])
            }
        }
    }

    @objc func getCurrentEntitlement(_ call: CAPPluginCall) {
        Task { @MainActor in
            call.resolve(await currentEntitlement())
        }
    }

    @objc func openSubscriptionManagement(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard let url = URL(string: "https://apps.apple.com/account/subscriptions") else {
                call.resolve(["opened": false])
                return
            }
            UIApplication.shared.open(url) { opened in call.resolve(["opened": opened]) }
        }
    }
}
