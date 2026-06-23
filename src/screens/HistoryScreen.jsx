import React, {
  useCallback,
  useState,
  useMemo,
} from "react";

import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
} from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import {
  getInvoices,
  deleteInvoice,
} from "../services/storage";
import { Colors } from "../theme/colors";

export default function HistoryScreen({
  navigation,
}) {
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");

  useFocusEffect(
    useCallback(() => {
      loadInvoices();
    }, [])
  );

  const loadInvoices = async () => {
    const data = await getInvoices();
    setInvoices(data);
  };

// ---------- search bar filter ----------- 
  const filteredInvoices = useMemo(() => {
  if (!search.trim()) return invoices;

  return invoices.filter((invoice) =>
    invoice.invoiceNumber
      ?.toLowerCase()
      .includes(search.toLowerCase())
  );
}, [search, invoices]);

  const renderItem = ({ item }) => (
<View  style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.invoiceNo}>
          {item.invoiceNumber}
        </Text>

        <Text style={styles.date}>
          {item.date}
        </Text>
      </View>

      <Text style={styles.customer}>
        {item.customerName  ||
          "No Customer"} , {item.customerAddress}
      </Text>

      <Text style={styles.customer}>
        {item.customerMobile  ||
          "No Customer"}
      </Text>


  
      <View style={styles.bottomRow}>
        <Text style={styles.date}>
          Amount: 
        </Text>

        <Text style={styles.total}>
          ₹ {item.grandTotal.toFixed(2)}
        </Text>
      </View>
    </View>
  );

  // -------- handle export pdf ----------- 
  const handleExportAllInvoices = async () => {
  try {
    const invoices = await getInvoices();

    if (!invoices.length) {
      Alert.alert(
        "No Data",
        "No invoices available."
      );
      return;
    }

    let rows = "";

    invoices.forEach((invoice, index) => {
     rows += `
            <tr>
              <td>${index + 1}</td>
              <td>${invoice.invoiceNumber}</td>
              <td>${invoice.customerName || "-"}</td>
              <td>${invoice.customerMobile || "-"}</td>
              <td>${invoice.paymentMode || "-"}</td>
              <td>₹${invoice.grandTotal}</td>
            </tr>

            <tr>
              <td colspan="6">
                <strong>Address:</strong>
                ${invoice.customerAddress || "-"}
              </td>
            </tr>
            `;
    });

    const html = `
      <html>
      <body>

        <h1>Invoice Report by Bill Banao</h1>

        <p>
          Total Invoices :
          ${invoices.length}
        </p>

        <table
          border="1"
          cellspacing="0"
          cellpadding="8"
          width="100%"
        >
          <tr>
            <th>#</th>
            <th>Invoice No</th>
            <th>Customer</th>
            <th>Mobile</th>
            <th>Payment</th>
            <th>Total</th>
          </tr>

          ${rows}

        </table>

      </body>
      </html>
    `;

    const { uri } =
      await Print.printToFileAsync({
        html,
      });

    await Sharing.shareAsync(uri);
  } catch (error) {
    console.log(error);
  }
};

  return (
    <SafeAreaView style={styles.container}>

<View style={styles.searchContainer}>
  <Ionicons
    name="search-outline"
    size={20}
    color="#999"
  />

  <TextInput
    placeholder="Search Invoice Number..."
    placeholderTextColor={Colors.placeholder}
    value={search}
    onChangeText={setSearch}
    style={styles.searchInput}
  />
</View>


      {invoices.length === 0 ? (
        <View style={styles.emptyBox}>
          <Ionicons
            name="document-text-outline"
            size={60}
            color="#bbb"
          />

          <Text style={styles.emptyText}>
            No Invoice Found
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredInvoices}
          keyExtractor={(item) =>
            item.id.toString()
          }
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      )}

<TouchableOpacity
      style={styles.exportBtn}
      onPress={handleExportAllInvoices}
    >
      <Ionicons
        name="download-outline"
        size={22}
        color="#fff"
      />

      <Text style={styles.exportBtnText}>
      PDF बनाए 
      </Text>
    </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6fa",
    padding: 15,
    marginTop:25
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    elevation: 3,
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  invoiceNo: {
    fontSize: 17,
    fontWeight: "700",
  },

  searchContainer: {
  backgroundColor: "#fff",
  flexDirection: "row",
  alignItems: "center",
  borderRadius: 14,
  paddingHorizontal: 14,
  marginBottom: 15,
  height: 55,
},

searchInput: {
  flex: 1,
  marginLeft: 10,
  fontSize: 15,
},

  customer: {
    marginTop: 2,
    fontSize: 15,
    color: "#555",
  },

  bottomRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  date: {
    color: "#777",
  },

  total: {
    fontSize: 16,
    fontWeight: "700",
    color: "#03b303",
  },

  emptyBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: "#888",
  },
  exportBtn: {
  backgroundColor: "#FF9E6D",
  height: 58,
  borderRadius: 16,

  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",

  marginTop: 20,
  marginBottom: 30,

  elevation: 4,

  shadowColor: "#000",
  shadowOpacity: 0.1,
  shadowRadius: 8,
  shadowOffset: {
    width: 0,
    height: 4,
  },
},

exportBtnText: {
  color: "#fff",
  fontSize: 16,
  fontWeight: "700",
  marginLeft: 8,
},
});