import '../models/voucher_model.dart';
import './crypto_service.dart';
import './database_service.dart';

class VoucherService {
  final _crypto = CryptoService();
  final _db = DatabaseService();

  // In a real system, this would be the public key of the central authority.
  // For this MVP, we'll use a placeholder that matches a known private key for testing.
  static const String issuerPublicKey = "0000000000000000000000000000000000000000000000000000000000000000";

  Future<String?> redeemVoucher(String voucherJson) async {
    try {
      final voucher = VoucherModel.fromJson(voucherJson);

      // 1. Verify Issuer
      if (voucher.issuerPublicKey != issuerPublicKey) {
        return "Invalid Issuer";
      }

      // 2. Verify Signature
      final isValid = await _crypto.verifySignature(
        voucher.signingData,
        voucher.signature,
        voucher.issuerPublicKey,
      );
      if (!isValid) {
        return "Invalid Signature";
      }

      // 3. Check Expiration
      if (voucher.expiration < DateTime.now().millisecondsSinceEpoch) {
        return "Voucher Expired";
      }

      // 4. Check if already used
      final isUsed = await _db.isVoucherUsed(voucher.voucherId);
      if (isUsed) {
        return "Voucher Already Used";
      }

      // 5. Apply to balance
      await _db.insertVoucher(voucher.voucherId, voucher.amount);
      return null; // Success
    } catch (e) {
      return "Error processing voucher: $e";
    }
  }
}
