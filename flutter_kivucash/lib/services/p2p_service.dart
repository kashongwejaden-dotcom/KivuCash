import 'dart:typed_data';
import 'package:nearby_connections/nearby_connections.dart';
import '../models/transaction_model.dart';

class P2PService {
  final Strategy strategy = Strategy.P2P_STAR;
  final String userName = "KivuUser_${DateTime.now().millisecondsSinceEpoch}";

  Function(TransactionModel)? onTransactionReceived;
  Function(String)? onConnectionFound;

  Future<bool> startAdvertising() async {
    try {
      return await Nearby().startAdvertising(
        userName,
        strategy,
        onConnectionInitiated: (id, info) async {
          await Nearby().acceptConnection(id, onPayLoadRecieved: (id, payload) {
            if (payload.type == PayloadType.BYTES) {
              String str = String.fromCharCodes(payload.bytes!);
              if (onTransactionReceived != null) {
                onTransactionReceived!(TransactionModel.fromJson(str));
              }
            }
          });
        },
        onConnectionResult: (id, status) {
          print("Connection Result: $status");
        },
        onDisconnected: (id) {
          print("Disconnected: $id");
        },
      );
    } catch (e) {
      print("Error Advertising: $e");
      return false;
    }
  }

  Future<bool> startDiscovery() async {
    try {
      return await Nearby().startDiscovery(
        userName,
        strategy,
        onEndpointFound: (id, name, serviceId) {
          if (onConnectionFound != null) onConnectionFound!(id);
        },
        onEndpointLost: (id) {
          print("Endpoint Lost: $id");
        },
      );
    } catch (e) {
      print("Error Discovery: $e");
      return false;
    }
  }

  Future<void> stopAll() async {
    await Nearby().stopAdvertising();
    await Nearby().stopDiscovery();
    await Nearby().stopAllEndpoints();
  }

  Future<void> sendTransaction(String endpointId, TransactionModel tx) async {
    String jsonTx = tx.toJson();
    await Nearby().sendBytesPayload(endpointId, Uint8List.fromList(jsonTx.codeUnits));
  }

  Future<void> connectToEndpoint(String endpointId) async {
    await Nearby().requestConnection(
      userName,
      endpointId,
      onConnectionInitiated: (id, info) async {
        await Nearby().acceptConnection(id, onPayLoadRecieved: (id, payload) {
           if (payload.type == PayloadType.BYTES) {
              String str = String.fromCharCodes(payload.bytes!);
              if (onTransactionReceived != null) {
                onTransactionReceived!(TransactionModel.fromJson(str));
              }
            }
        });
      },
      onConnectionResult: (id, status) {
        print("Connection Result: $status");
      },
      onDisconnected: (id) {
        print("Disconnected: $id");
      },
    );
  }
}
