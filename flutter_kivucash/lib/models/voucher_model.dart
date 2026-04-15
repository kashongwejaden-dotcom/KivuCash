import 'dart:convert';

class VoucherModel {
  final String voucherId;
  final double amount;
  final String issuerPublicKey;
  final int expiration;
  final String signature;

  VoucherModel({
    required this.voucherId,
    required this.amount,
    required this.issuerPublicKey,
    required this.expiration,
    required this.signature,
  });

  Map<String, dynamic> toMap() {
    return {
      'voucherId': voucherId,
      'amount': amount,
      'issuerPublicKey': issuerPublicKey,
      'expiration': expiration,
      'signature': signature,
    };
  }

  factory VoucherModel.fromMap(Map<String, dynamic> map) {
    return VoucherModel(
      voucherId: map['voucherId'],
      amount: (map['amount'] as num).toDouble(),
      issuerPublicKey: map['issuerPublicKey'],
      expiration: map['expiration'],
      signature: map['signature'],
    );
  }

  String toJson() => json.encode(toMap());

  factory VoucherModel.fromJson(String source) =>
      VoucherModel.fromMap(json.decode(source));

  // Data to be signed: ID + Amount + Issuer + Expiration
  String get signingData => "$voucherId$amount$issuerPublicKey$expiration";
}
