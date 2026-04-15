import 'dart:convert';

class TransactionModel {
  final String id;
  final String senderPublicKey;
  final String receiverPublicKey;
  final double amount;
  final int timestamp;
  final String signature;

  TransactionModel({
    required this.id,
    required this.senderPublicKey,
    required this.receiverPublicKey,
    required this.amount,
    required this.timestamp,
    required this.signature,
  });

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'senderPublicKey': senderPublicKey,
      'receiverPublicKey': receiverPublicKey,
      'amount': amount,
      'timestamp': timestamp,
      'signature': signature,
    };
  }

  factory TransactionModel.fromMap(Map<String, dynamic> map) {
    return TransactionModel(
      id: map['id'],
      senderPublicKey: map['senderPublicKey'],
      receiverPublicKey: map['receiverPublicKey'],
      amount: map['amount'],
      timestamp: map['timestamp'],
      signature: map['signature'],
    );
  }

  String toJson() => json.encode(toMap());

  factory TransactionModel.fromJson(String source) =>
      TransactionModel.fromMap(json.decode(source));

  // Data to be signed: ID + Sender + Receiver + Amount + Timestamp
  String get signingData => "$id$senderPublicKey$receiverPublicKey$amount$timestamp";
}
