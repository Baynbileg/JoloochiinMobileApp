import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { AvailableOrder, getAvailableOrders } from "../../lib/api";

const POLL_MS = 10_000;

const formatMoney = (n: number) =>
  `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")}₮`;

const timeAgo = (iso: string) => {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  return `${Math.floor(mins / 60)} h ago`;
};

const orderTotal = (o: AvailableOrder) =>
  o.items.reduce((sum, i) => sum + i.quantity * i.unit_price, 0);

export default function HomeScreen() {
  const [orders, setOrders] = useState<AvailableOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setOrders(await getAvailableOrders());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_MS);
    return () => clearInterval(timer);
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Нээлттэй хүргэлт</Text>
      <Text style={styles.subtitle}>
        {orders.length} {orders.length === 1 ? "order" : "orders"} Жолооч
      </Text>

      {error && (
        <Pressable style={styles.errorBox} onPress={load}>
          <Text style={styles.errorText}>{error}. Дахин.</Text>
        </Pressable>
      )}

      <FlatList
        data={orders}
        keyExtractor={(o) => String(o.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <Text style={styles.empty}>Хоосон.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.orderId}>Order #{item.id}</Text>
              <Text style={styles.time}>{timeAgo(item.created_at)}</Text>
            </View>

            <Text style={styles.address}>📍 {item.delivery_address}</Text>

            <View style={styles.items}>
              {item.items.map((i) => (
                <Text key={i.product_id} style={styles.itemText}>
                  {i.quantity} × {i.name}
                </Text>
              ))}
            </View>

            <Text style={styles.total}>{formatMoney(orderTotal(item))}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f7", paddingTop: 64, paddingHorizontal: 20 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#fff" },
  title: { fontSize: 28, fontWeight: "700" },
  subtitle: { fontSize: 15, color: "#666", marginTop: 4, marginBottom: 16 },
  list: { paddingBottom: 32, gap: 12 },
  empty: { textAlign: "center", color: "#888", marginTop: 48, fontSize: 15 },
  errorBox: {
    backgroundColor: "#fee2e2",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: { color: "#b91c1c", fontSize: 14 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  orderId: { fontSize: 16, fontWeight: "700" },
  time: { fontSize: 13, color: "#888" },
  address: { fontSize: 15, color: "#333", marginBottom: 10 },
  items: { gap: 2, marginBottom: 12 },
  itemText: { fontSize: 14, color: "#555" },
  total: { fontSize: 18, fontWeight: "700", color: "#4f46e5" },
});