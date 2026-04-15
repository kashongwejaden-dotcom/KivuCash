import 'package:flutter/material.dart';
import 'package:uuid/uuid.dart';
import '../models/transaction_model.dart';
import '../services/crypto_service.dart';
import '../services/database_service.dart';
import '../services/p2p_service.dart';

class SendScreen extends StatefulWidget {
  const SendScreen({super.key});

  @override
  State<SendScreen> createState() => _SendScreenState();
}

class _SendScreenState extends State<SendScreen> {
  final _receiverController = TextEditingController();
  final _amountController = TextEditingController();
  final _p2p = P2PService();
  final _crypto = CryptoService();
  final _db = DatabaseService();
  
  bool _isSearching = false;
  String? _targetEndpointId;
  bool _isSending = false;

  @override
  void initState() {
    super.initState();
    _p2p.onConnectionFound = (id) {
      setState(() {
        _targetEndpointId = id;
        _isSearching = false;
      });
      _p2p.connectToEndpoint(id);
    };
  }

  @override
  void dispose() {
    _p2p.stopAll();
    super.dispose();
  }

  Future<void> _startSearch() async {
    setState(() => _isSearching = true);
    await _p2p.startDiscovery();
  }

  Future<void> _send() async {
    if (_targetEndpointId == null) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text("No device connected")));
      return;
    }

    setState(() => _isSending = true);

    try {
      final senderPubKey = await _crypto.getPublicKey();
      final amount = double.parse(_amountController.text);
      final txId = const Uuid().v4();
      final timestamp = DateTime.now().millisecondsSinceEpoch;

      final txData = "$txId$senderPubKey${_receiverController.text}$amount$timestamp";
      final signature = await _crypto.signData(txData);

      final tx = TransactionModel(
        id: txId,
        senderPublicKey: senderPubKey,
        receiverPublicKey: _receiverController.text,
        amount: amount,
        timestamp: timestamp,
        signature: signature,
      );

      await _p2p.sendTransaction(_targetEndpointId!, tx);
      await _db.insertTransaction(tx);

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text("Transaction Sent!")));
        Navigator.pop(context);
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text("Error: $e")));
    } finally {
      setState(() => _isSending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Send Money")),
      body: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          children: [
            TextField(
              controller: _receiverController,
              decoration: const InputDecoration(labelText: "Receiver Public ID", border: OutlineInputBorder()),
            ),
            const SizedBox(height: 16),
            TextField(
              controller: _amountController,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: "Amount (DoK)", border: OutlineInputBorder()),
            ),
            const SizedBox(height: 32),
            if (_targetEndpointId == null)
              ElevatedButton.icon(
                onPressed: _isSearching ? null : _startSearch,
                icon: _isSearching ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(strokeWidth: 2)) : const Icon(Icons.search),
                label: Text(_isSearching ? "Searching for devices..." : "Search for Receiver Device"),
              )
            else
              Text("Connected to device: $_targetEndpointId", style: const TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
            const Spacer(),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                onPressed: _isSending || _targetEndpointId == null ? null : _send,
                style: ElevatedButton.styleFrom(backgroundColor: Colors.blue, foregroundColor: Colors.white),
                child: _isSending ? const CircularProgressIndicator(color: Colors.white) : const Text("SEND OFFLINE"),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
