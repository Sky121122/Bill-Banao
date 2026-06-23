import React, { useEffect, useMemo, useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../theme/colors";
import { getBusinessDetails, getInvoiceCounter, saveBusinessDetails, saveInvoice, saveInvoiceCounter } from "../services/storage";
import generateInvoiceHtml from "../utils/generateInvoiceHtml";


export default function InvoiceScreen({navigation}) {
  const [businessData, setBusinessData] = useState(null);
  const [invoiceNumber, setInvoiceNumber] = useState("");
const [currentDate, setCurrentDate] = useState("");
const [paymentMode, setPaymentMode] = useState("Cash");

  const [customerName, setCustomerName] = useState("");
  const [customerMobile, setCustomerMobile] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");

  const [gstPercent, setGstPercent] = useState(18);

  const [items, setItems] = useState([
    {
      id: Date.now(),
      name: "",
      quantity: "",
      price: "",
    },
  ]);

useEffect(() => {
  initializeInvoice();
}, []);

// --- invoice initalize code --- 
const initializeInvoice = async () => {
  const data = await getBusinessDetails();
// console.log(data);
  setBusinessData(data);

  const counter =
    await getInvoiceCounter();

  const today = new Date();

  const day = String(
    today.getDate()
  ).padStart(2, "0");

  const month = String(
    today.getMonth() + 1
  ).padStart(2, "0");

  const year = String(
    today.getFullYear()
  ).slice(-2);

  const prefix = (
    data?.businessName || "INV"
  )
    .replace(/\s/g, "")
    .substring(0, 3)
    .toUpperCase();

  setInvoiceNumber(
    `${prefix}-${day}${month}${year}-${String(
      counter
    ).padStart(3, "0")}`
  );

  setCurrentDate(
    today.toLocaleDateString("en-IN")
  );
};

  const loadBusinessData = async () => {
    const data = await getBusinessDetails();
    setBusinessData(data);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now(),
        name: "",
        quantity: "",
        price: "",
      },
    ]);
  };

  const removeItem = (id) => {
    if (items.length === 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const updateItem = (id, field, value) => {
    setItems(
      items.map((item) =>
        item.id === id
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  const subTotal = useMemo(() => {
    return items.reduce((total, item) => {
      const qty = Number(item.quantity) || 0;
      const price = Number(item.price) || 0;

      return total + qty * price;
    }, 0);
  }, [items]);

  const gstAmount = useMemo(() => {
    return (subTotal * gstPercent) / 100;
  }, [subTotal, gstPercent]);

  const grandTotal = useMemo(() => {
    return subTotal + gstAmount;
  }, [subTotal, gstAmount]);


  // --- reset form on button click ------
const resetInvoiceForm = async () => {
  const currentCounter =
    await getInvoiceCounter();

  const nextCounter =
    currentCounter + 1;

  await saveInvoiceCounter(
    nextCounter
  );

  setCustomerName("");
  setCustomerMobile("");
  setCustomerAddress("");

  setItems([
    {
      id: Date.now(),
      name: "",
      quantity: "",
      price: "",
    },
  ]);

  setGstPercent(18);

  const business =
    await getBusinessDetails();

  const today = new Date();

  const day = String(
    today.getDate()
  ).padStart(2, "0");

  const month = String(
    today.getMonth() + 1
  ).padStart(2, "0");

  const year = String(
    today.getFullYear()
  ).slice(-2);

  const prefix = (
    business?.businessName || "INV"
  )
    .replace(/\s/g, "")
    .substring(0, 3)
    .toUpperCase();

  setInvoiceNumber(
    `${prefix}-${day}${month}${year}-${String(
      nextCounter
    ).padStart(3, "0")}`
  );
};

// -------- save invoice history ------ 
const invoiceData = {
  id: Date.now(),
  invoiceNumber,
  date: currentDate,

  customerName,
  customerMobile,
  customerAddress,

  items,

  gstPercent,
  subTotal,
  gstAmount,
  grandTotal,

  paymentMode,
};

  // ---- handle invoice share --- 
  const handleShareInvoice = async () => {
  try {

      let signatureBase64 = "";

      if (businessData?.signature) {
        signatureBase64 =
          await FileSystem.readAsStringAsync(
            businessData.signature,
            {
              encoding: "base64",
            }
          );
      }

      // --------- validation chceck ------------ 

           const hasEmptyItem = items.some(
              (item) =>
                !item.name.trim() ||
                !item.quantity ||
                !item.price
            );

            if (
              !customerName.trim() ||
              !customerMobile.trim() ||
              !customerAddress.trim() ||
              hasEmptyItem
            ) {
              Alert.alert(
                "Validation Error",
                "कृपया सभी ग्राहक और आइटम की जानकारी भरें"
              );
              return;
            }


  const html = generateInvoiceHtml({
   businessData,
      signatureBase64,
      invoiceNumber,
      currentDate,
      customerName,
      customerMobile,
      customerAddress,
      items,
      subTotal,
      gstPercent,
      gstAmount,
      grandTotal,
      paymentMode,
});

    const { uri } =
      await Print.printToFileAsync({
        html,
      });

    await Sharing.shareAsync(uri);
    await saveInvoice(invoiceData);
   await resetInvoiceForm();
  } catch (error) {
    console.log(error);
  }
};

// --- handle print invoice ---
const handlePrintInvoice = async () => {
  try {

        let signatureBase64 = "";

      if (businessData?.signature) {
        signatureBase64 =
          await FileSystem.readAsStringAsync(
            businessData.signature,
            {
              encoding: "base64",
            }
          );
      }

      // --------- validition check -------- \
            const hasEmptyItem = items.some(
              (item) =>
                !item.name.trim() ||
                !item.quantity ||
                !item.price
            );

            if (
              !customerName.trim() ||
              !customerMobile.trim() ||
              !customerAddress.trim() ||
              hasEmptyItem
            ) {
              Alert.alert(
                "Validation Error",
                "कृपया सभी ग्राहक और आइटम की जानकारी भरें"
              );
              return;
            }

    const html = generateInvoiceHtml({
      businessData,
      signatureBase64,
      invoiceNumber,
      currentDate,
      customerName,
      customerMobile,
      customerAddress,
      items,
      subTotal,
      gstPercent,
      gstAmount,
      grandTotal,
      paymentMode,
    });

    await Print.printAsync({
      html,
    });
    await saveInvoice(invoiceData);
    await resetInvoiceForm();
  } catch (error) {
    console.log(error);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Business Details */}

      <View style={styles.businessCard}>

  <View style={styles.businessHeader}>
    <Text style={styles.businessTitle}>
      {businessData?.businessName}
    </Text>

    <TouchableOpacity
      onPress={() =>
        navigation.navigate("Setting")
      }
      style={styles.settingIcon}
    >
      <Ionicons
        name="menu"
        size={26}
        color="#FF9E6D"
      />
    </TouchableOpacity>
  </View>

  <Text style={styles.detailText}>
    {businessData?.mobile}
  </Text>

  <Text style={styles.detailText}>
    {businessData?.location}
  </Text>

  {businessData?.gstNo ? (
    <Text style={styles.detailText}>
      GST : {businessData?.gstNo}
    </Text>
  ) : null}

</View>

        {/* Invoice Header */}

  <View style={styles.invoiceHeader}>
  <View>
    <Text style={styles.label}>Invoice No</Text>
    <Text style={styles.value}>
      {invoiceNumber}
    </Text>
  </View>

  <View>
    <Text style={styles.label}>Date</Text>
    <Text style={styles.value}>
      {currentDate}
    </Text>
  </View>
</View>

        {/* Customer Details */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            ग्राहक की जानकारी
          </Text>

          <TextInput
            style={styles.input}
            placeholder="ग्राहक का नाम"
              placeholderTextColor={Colors.placeholder}
            value={customerName}
            onChangeText={setCustomerName}
          />

          <TextInput
            style={styles.input}
            placeholder="मोबाइल नंबर"
              placeholderTextColor={Colors.placeholder}
            keyboardType="phone-pad"
            value={customerMobile}
            onChangeText={setCustomerMobile}
          />

          <TextInput
            style={[styles.input, { height: 52 }]}
            placeholder="पता"
              placeholderTextColor={Colors.placeholder}
            multiline
            value={customerAddress}
            onChangeText={setCustomerAddress}
          />
        </View>

        {/* Items */}

        <Text style={styles.sectionTitle}>
          वस्तुएँ
        </Text>

        {items.map((item, index) => {
          const qty = Number(item.quantity) || 0;
          const price = Number(item.price) || 0;
          const total = qty * price;

          return (
            <View key={item.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>
                  वस्तु {index + 1}
                </Text>

                <TouchableOpacity
                  onPress={() =>
                    removeItem(item.id)
                  }
                >
                  <Ionicons
                    name="trash-outline"
                    size={22}
                    color="red"
                  />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="वस्तु का नाम"
                  placeholderTextColor={Colors.placeholder}
                value={item.name}
                onChangeText={(value) =>
                  updateItem(
                    item.id,
                    "name",
                    value
                  )
                }
              />

              <TextInput
                style={styles.input}
                placeholder="मात्रा"
                  placeholderTextColor={Colors.placeholder}
                keyboardType="numeric"
                value={item.quantity}
                onChangeText={(value) =>
                  updateItem(
                    item.id,
                    "quantity",
                    value
                  )
                }
              />

              <TextInput
                style={styles.input}
                placeholder="मूल्य"
                  placeholderTextColor={Colors.placeholder}
                keyboardType="numeric"
                value={item.price}
                onChangeText={(value) =>
                  updateItem(
                    item.id,
                    "price",
                    value
                  )
                }
              />

              <Text style={styles.itemTotal}>
                कुल: ₹ {total}
              </Text>
            </View>
          );
        })}

        <TouchableOpacity
          style={styles.addButton}
          onPress={addItem}
        >
          <Text style={styles.addButtonText}>
            + वस्तु जोड़ें
          </Text>
        </TouchableOpacity>

        {/* GST */}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            GST
          </Text>

          <View style={styles.gstRow}>
            {[0, 5, 12, 18, 28].map((gst) => (
              <TouchableOpacity
                key={gst}
                style={[
                  styles.gstButton,
                  gstPercent === gst &&
                    styles.activeGst,
                ]}
                onPress={() =>
                  setGstPercent(gst)
                }
              >
                <Text>{gst}%</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Summary */}

        <View style={styles.summaryCard}>
          <Text style={styles.summaryText}>
            उप-योग : ₹ {subTotal}
          </Text>

          <Text style={styles.summaryText}>
            GST ({gstPercent}%): ₹{" "}
            {gstAmount.toFixed(2)}
          </Text>

          <Text style={styles.grandTotal}>
            कुल राशि : ₹{" "}
            {grandTotal.toFixed(2)}
          </Text>
        </View>


        <View style={styles.paymentCard}>
  <Text style={styles.sectionTitle}>
    Payment Mode
  </Text>

  <View style={styles.paymentRow}>
    <TouchableOpacity
      style={[
        styles.paymentBtn,
        paymentMode === "Cash" &&
          styles.activePayment,
      ]}
      onPress={() =>
        setPaymentMode("Cash")
      }
    >
      <Text
        style={[
          styles.paymentText,
          paymentMode === "Cash" && {
            color: "#fff",
          },
        ]}
      >
        Cash
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={[
        styles.paymentBtn,
        paymentMode === "Online" &&
          styles.activePayment,
      ]}
      onPress={() =>
        setPaymentMode("Online")
      }
    >
      <Text
        style={[
          styles.paymentText,
          paymentMode === "Online" && {
            color: "#fff",
          },
        ]}
      >
        Online
      </Text>
    </TouchableOpacity>
  </View>
</View>

              <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleShareInvoice}
        >
          <Text style={styles.saveBtnText}>
            PDF Share करें
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.pdfBtn}
          onPress={handlePrintInvoice}
        >
          <Text style={styles.pdfBtnText}>
            PDF बनाएं
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingHorizontal:15,
    paddingTop:35
    // marginTop:25
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
  },

  businessHeader: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 10,
},

  businessName: {
    fontSize: 22,
    fontWeight: "700",
  },
  settingIcon:{
    borderWidth:1,
    borderColor:"#fff",
    borderRadius:10,
    padding:2
  },

  info: {
    marginTop: 5,
    color: "#555",
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  invoiceText: {
    fontWeight: "700",
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 10,
    height: 50,
    backgroundColor: "#fff",
  },

  itemCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
  },

  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  itemTitle: {
    fontWeight: "700",
  },

  itemTotal: {
    fontWeight: "700",
    color: Colors.button,
  },

  addButton: {
    backgroundColor: Colors.button,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 15,
  },

  addButtonText: {
    color: "#000",
    fontWeight: "700",
  },

  gstRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },

  gstButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#eee",
  },

  activeGst: {
    backgroundColor: "#ffd6c2",
  },

  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
  },

  summaryText: {
    fontSize: 16,
    marginBottom: 10,
  },

  grandTotal: {
    fontSize: 22,
    fontWeight: "700",
  },

  saveBtn: {
    backgroundColor: Colors.button,
    height: 55,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  saveBtnText: {
    color: "#fff",
    fontWeight: "700",
  },

  pdfBtn: {
    backgroundColor: "#2f2f33",
    height: 55,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 40,
  },

  pdfBtnText: {
    color: "#fff",
    fontWeight: "700",
  },

  businessCard: {
  backgroundColor: "#2f2f33",
  borderRadius: 24,
  padding: 20,
  marginBottom: 15,
},

businessTitle: {
  color: "#fff",
  fontSize: 24,
  fontWeight: "700",
},

ownerText: {
  color: "#fff",
  marginTop: 4,
},

detailText: {
  color: "#d1d5db",
  marginTop: 5,
},

invoiceHeader: {
  backgroundColor: "#fff",
  borderRadius: 18,
  paddingHorizontal:18,
  paddingVertical:12,
  marginBottom: 15,
  flexDirection: "row",
  justifyContent: "space-between",
},

label: {
  color: "#9ca3af",
  fontSize: 12,
},

value: {
  fontWeight: "700",
  marginTop: 4,
  fontSize: 15,
},
paymentCard: {
  backgroundColor: "#fff",
  borderRadius: 16,
  padding: 15,
  marginBottom: 15,
},

paymentRow: {
  flexDirection: "row",
  gap: 10,
},

paymentBtn: {
  flex: 1,
  height: 50,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: "#E5E7EB",
  justifyContent: "center",
  alignItems: "center",
},

activePayment: {
  backgroundColor: "#FF9E6D",
  borderColor: "#FF9E6D",
},

paymentText: {
  fontWeight: "600",
},
});