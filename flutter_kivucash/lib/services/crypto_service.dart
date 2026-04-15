import 'dart:convert';
import 'package:cryptography/cryptography.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:hex/hex.dart';

class CryptoService {
  final _storage = const FlutterSecureStorage();
  final _algorithm = Ed25519();

  Future<KeyPair> getOrGenerateKeyPair() async {
    String? privKeyHex = await _storage.read(key: 'private_key');
    
    if (privKeyHex == null) {
      final keyPair = await _algorithm.newKeyPair();
      final privKey = await keyPair.extractPrivateKeyBytes();
      await _storage.write(key: 'private_key', value: HEX.encode(privKey));
      
      final pubKey = await keyPair.extractPublicKey();
      await _storage.write(key: 'public_key', value: HEX.encode(pubKey.bytes));
      
      return keyPair;
    } else {
      final privKeyBytes = HEX.decode(privKeyHex);
      return await _algorithm.newKeyPairFromSeed(privKeyBytes);
    }
  }

  Future<String> getPublicKey() async {
    String? pubKey = await _storage.read(key: 'public_key');
    if (pubKey == null) {
      await getOrGenerateKeyPair();
      pubKey = await _storage.read(key: 'public_key');
    }
    return pubKey!;
  }

  Future<String> signData(String data) async {
    final keyPair = await getOrGenerateKeyPair();
    final signature = await _algorithm.sign(
      utf8.encode(data),
      keyPair: keyPair,
    );
    return HEX.encode(signature.bytes);
  }

  Future<bool> verifySignature(String data, String signatureHex, String publicKeyHex) async {
    final signatureBytes = HEX.decode(signatureHex);
    final publicKeyBytes = HEX.decode(publicKeyHex);
    
    final signature = Signature(signatureBytes, publicKey: SimplePublicKey(publicKeyBytes, type: KeyPairType.ed25519));
    
    return await _algorithm.verify(
      utf8.encode(data),
      signature: signature,
    );
  }
}
