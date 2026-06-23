import React, {
  useEffect,
  useState,
} from "react";
import { Modal } from "react-native";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
   ScrollView,
  Alert,
  Image,
  
} from "react-native";

import * as ImagePicker from "expo-image-picker";

import {
  getBusinessDetails,
  logoutUser,
  getBusinessQR,
  saveBusinessQR,
  getInvoices,
} from "../services/storage";

import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";

export default function SettingsScreen({navigation}) {

    const [businessData, setBusinessData] = useState(null);
    const [qrImage, setQrImage] = useState(null);

    const [modalVisible, setModalVisible] = useState(false);

    const [cashCollection, setCashCollection] = useState(0);

    const [onlineCollection, setOnlineCollection] = useState(0);

    const [todayCollection, setTodayCollection] = useState(0);

            useEffect(() => {
            loadData();
            }, []);

          // ---- upload qr code code ---------- 
          const pickQR = async () => {
            const result =
              await ImagePicker.launchImageLibraryAsync(
                {
                  mediaTypes:
                    ImagePicker.MediaTypeOptions
                      .Images,
                  quality: 1,
                }
              );

            if (!result.canceled) {
              const uri =
                result.assets[0].uri;

              await saveBusinessQR(uri);

              setQrImage(uri);
            }
          };


          const loadData = async () => {
          const data =
            await getBusinessDetails();

          setBusinessData(data);

          const qr =
            await getBusinessQR();

          setQrImage(qr);

          calculateTodayCollection();
          };

          // ------------ calcucation function -------- 
         const calculateTodayCollection =
          async () => {
            const invoices =
              await getInvoices();

            const today =
              new Date().toLocaleDateString(
                "en-IN"
              );

            const todayInvoices =
              invoices.filter(
                (item) => item.date === today
              );

            const total =
              todayInvoices.reduce(
                (sum, item) =>
                  sum +
                  Number(item.grandTotal || 0),
                0
              );

            const cash =
              todayInvoices
                .filter(
                  (item) =>
                    item.paymentMode === "Cash"
                )
                .reduce(
                  (sum, item) =>
                    sum +
                    Number(
                      item.grandTotal || 0
                    ),
                  0
                );

            const online =
              todayInvoices
                .filter(
                  (item) =>
                    item.paymentMode ===
                    "Online"
                )
                .reduce(
                  (sum, item) =>
                    sum +
                    Number(
                      item.grandTotal || 0
                    ),
                  0
                );

            setTodayCollection(total);
            setCashCollection(cash);
            setOnlineCollection(online);
          };

// === handle lougout function =========== 
const handleLogout = () => {
  Alert.alert(
    "Logout",
    "Are you sure?",
    [
      {
        text: "Cancel",
      },
      {
        text: "Logout",
        onPress: async () => {
          await  signOut(auth);

          navigation.replace(
            "Login"
          );
        },
      },
    ]
  );
};


  return (
<>
{/* ------------ new modal to see all amount collection -----  */}
    <Modal
  visible={modalVisible}
  transparent
  animationType="fade"
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>

      <Text style={styles.modalTitle}>
        आज की बिक्री
      </Text>

      <Text style={styles.modalAmount}>
        ₹ {todayCollection.toFixed(2)}
      </Text>

      <Text style={styles.modalText}>
        नकद: ₹ {cashCollection.toFixed(2)}
      </Text>

      <Text style={styles.modalText}>
        ऑनलाइन: ₹ {onlineCollection.toFixed(2)}
      </Text>

      <TouchableOpacity
        style={styles.closeBtn}
        onPress={() =>
          setModalVisible(false)
        }
      >
        <Text style={styles.closeText}>
          बंद करें
        </Text>
      </TouchableOpacity>

    </View>
  </View>
</Modal>


<SafeAreaView style={styles.container}>
   <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
{/* ---------------- first section ---------  */}
  <Text style={styles.title}>
    Settings
  </Text>

  <View style={styles.businessCard}>

    <Text style={styles.businessName}>
      {businessData?.businessName}
    </Text>

    <Text style={styles.detail}>
      Owner: {businessData?.ownerName}
    </Text>

    <Text style={styles.detail}>
      Mobile: {businessData?.mobile}
    </Text>

    <Text style={styles.detail}>
      GST: {businessData?.gstNo || "-"}
    </Text>

  </View>

{/* ----------------- second section ----------  */}

<View style={styles.qrCard}>
  <Text style={styles.qrTitle}>
    भुगतान QR कोड
  </Text>

  {qrImage ? (
    <Image
      source={{ uri: qrImage }}
      style={styles.qrImage}
    />
  ) : (
    <Text style={styles.noQr}>
      QR Code Upload नहीं किया गया है
    </Text>
  )}

  <TouchableOpacity
    style={styles.uploadBtn}
    onPress={pickQR}
  >
    <Text style={styles.uploadText}>
      QR Upload करें
    </Text>
  </TouchableOpacity>
</View>

<View style={styles.collectionCard}>
  <Text style={styles.collectionLabel}>
    आज की बिक्री
  </Text>

  <TouchableOpacity
    style={styles.viewCollectionBtn}
    onPress={() => setModalVisible(true)}
  >
    <Text style={styles.viewCollectionText}>
      देखें
    </Text>
  </TouchableOpacity>
</View>


{/* ------ third section --------------- */}
  <TouchableOpacity
    style={styles.button}
    onPress={() =>
      navigation.navigate("History")
    }
  >
    <Text style={styles.buttonText}>पुराने बिल देखें</Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.button}
     onPress={() =>
    navigation.navigate("BusinessForm", {
      isEdit: true,
    })
  }
  >
    <Text style={styles.buttonText}>
        दुकान की जानकारी बदलें
    </Text>
  </TouchableOpacity>

  <TouchableOpacity
    style={styles.logoutBtn}
    onPress={handleLogout}
  >
    <Text style={styles.logoutText}>
      Logout
    </Text>
  </TouchableOpacity>
</ScrollView>
</SafeAreaView>
  </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal:20,
    paddingTop:35,
    backgroundColor: "#f7f7f7",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 25,
  },

  card: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 14,
    marginBottom: 15,
  },

  cardText: {
    fontSize: 16,
    fontWeight: "600",
  },
  businessCard: {
  backgroundColor: "#fff",
  padding: 18,
  borderRadius: 18,
  marginBottom: 20,
  borderColor:"#000",
  borderWidth:1,
},

businessName: {
  fontSize: 22,
  fontWeight: "700",
  marginBottom: 10,
},

detail: {
  fontSize: 15,
  color: "#555",
  marginBottom: 4,
  
},
collectionCard: {
  backgroundColor: "#fff",
  paddingHorizontal:20,
  paddingVertical:10,
  borderRadius: 18,
  marginBottom: 20,
  borderWidth: 1,
  borderColor: "#000",
},

collectionLabel: {
  fontSize: 15,
  color: "#666",
},

collectionAmount: {
  fontSize: 28,
  fontWeight: "700",
  color: "#ff9e6d",
  marginTop: 6,
},

qrCard: {
  backgroundColor: "#fff",
  borderRadius: 18,
  padding: 20,
  marginBottom: 20,
  borderWidth: 1,
  borderColor: "#000",
  alignItems: "center",
},

qrTitle: {
  fontSize: 18,
  fontWeight: "700",
},

qrImage: {
  width: 180,
  height: 180,
  marginVertical: 15,
},

noQr: {
  marginVertical: 20,
  color: "#777",
},

uploadBtn: {
  backgroundColor: "#ff9e6d",
  paddingHorizontal: 20,
  paddingVertical: 10,
  borderRadius: 10,
},

uploadText: {
  color: "#fff",
  fontWeight: "700",
},

button: {
  borderColor:"#000",
  borderWidth:1,
  backgroundColor: "#fff",
  padding: 18,
  borderRadius: 14,
  marginBottom: 15,
},

buttonText: {
  fontSize: 16,
  fontWeight: "600",
},

logoutBtn: {
  backgroundColor: "#ff4d4f",
  padding: 18,
  borderRadius: 14,
  marginTop: 20,
},

logoutText: {
  color: "#fff",
  textAlign: "center",
  fontWeight: "700",
  fontSize: 16,
},
viewCollectionBtn: {
  marginTop: 10,
  backgroundColor: "#ff9e6d",
  paddingVertical: 10,
  borderRadius: 10,
  alignItems: "center",
},

viewCollectionText: {
  color: "#fff",
  fontWeight: "700",
},

modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
},

modalCard: {
  width: "85%",
  backgroundColor: "#fff",
  borderRadius: 20,
  padding: 25,
},

modalTitle: {
  fontSize: 22,
  fontWeight: "700",
  textAlign: "center",
},

modalAmount: {
  fontSize: 30,
  fontWeight: "700",
  color: "#ff9e6d",
  textAlign: "center",
  marginVertical: 15,
},

modalText: {
  fontSize: 16,
  marginBottom: 10,
},

closeBtn: {
  backgroundColor: "#ff4d4f",
  marginTop: 15,
  padding: 12,
  borderRadius: 12,
  alignItems: "center",
},

closeText: {
  color: "#fff",
  fontWeight: "700",
},
});