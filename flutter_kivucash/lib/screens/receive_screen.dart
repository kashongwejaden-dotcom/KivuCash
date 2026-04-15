import 'package:flutter/material.dart';
import '../models/transaction_model.dart';
import '../services/crypto_service.dart';
import '../services/database_service.dart';
import '../services/p2p_service.dart';

class ReceiveScreen extends StatefulWidget {
  const ReceiveScreen({super.key});

  @override
  State<ReceiveScreen> createState() => _ReceiveScreenState();
}

class _ReceiveScreenState extends State<ReceiveScreen> {
  final _p2p = P2PService();
  final _crypto = CryptoService();
  final _db = DatabaseService();
  
  bool _isAdvertising = false;
  TransactionModel? _pendingTx;
  bool _isVerifying = false;

  @override
  void initState() {
    super.initState();
    _p2p.onTransactionReceived = (tx) {
      setState(() {
        _pendingTx = tx;
      });
    };
    _startAdvertising();
  }

  @override
  void dispose() {
    _p2p.stopAll();
    super.dispose();
  }

  Future<void> _startAdvertising() async {
    setState(() => _isAdvertising = true);
    await _p2p.startAdvertising();
  }

  Future<void> _acceptTransaction() async {
    if (_pendingTx == null) return;
    
    setState(() => _isVerifying = true);
    
    try {
      final isValid = await _crypto.verifySignature(
        _pendingTx!.signingData,
        _pendingTx!.signature,
        _pendingTx!.senderPublicKey,
      );

      if (isValid) {
        await _db.insertTransaction(_pendingTx!);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text("Transaction Verified & Saved!")));
          Navigator.pop(context);
        }
      } else {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text("INVALID SIGNATURE! Transaction Rejected."), backgroundColor: Colors.red));
        }
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text("Error: $e")));
    } finally {
      setState(() => _isVerifying = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text("Receive Money")),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (_pendingTx == null) ...[
                const CircularProgressIndicator(),
                const SizedBox(height: 24),
                const Text("Waiting for incoming transaction...", style: TextStyle(fontSize: 16, color: Colors.grey)),
                const SizedBox(height: 8),
                const Text("Keep this screen open on both devices", style: TextStyle(fontSize: 12, color: Colors.grey)),
              ] else ...[
                const Icon(Icons.account_balance_wallet, size: 64, color: Colors.green),
                const SizedBox(height: 24),
                const Text("Incoming Transaction Found!", style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                const SizedBox(height: 32),
                _InfoRow(label: "From", value: _pendingTx!.senderPublicKey),
                const SizedBox(height: 16),
                _InfoRow(label: "Amount", value: "${_pendingTx!.amount.toStringAsFixed(2)} DoK", isBold: true),
                const Spacer(),
                SizedBox(
                  width: double.infinity,
                  height: 50,
                  child: ElevatedButton(
                    onPressed: _isVerifying ? null : _acceptTransaction,
                    style: ElevatedButton.styleFrom(backgroundColor: Colors.green, foregroundColor: Colors.white),
                    child: _isVerifying ? const CircularProgressIndicator(color: Colors.white) : const Text("VERIFY & ACCEPT"),
                  ),
                ),
                const SizedBox(height: 16),
                TextButton(
                  onPressed: () => setState(() => _pendingTx = null),
                  child: const Text("Reject"),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _InfoRow extends StatelessWidget {
  final String label;
  final String value;
  final bool isBold;

  const _InfoRow({required this.label, required this.value, this.isBold = false});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(label, style: const TextStyle(fontSize: 12, color: Colors.grey, uppercase: true)),
        const SizedBox(height: 4),
        Text(value, style: TextStyle(fontSize: 14, fontWeight: isBold ? FontWeight.bold : FontWeight.normal, fontFamily: 'monospace'), textAlign: TextAlign.center),
      ],
    );
  }
}
