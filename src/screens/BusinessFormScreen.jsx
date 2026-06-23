import React, { useState } from "react";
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

import * as ImagePicker from "expo-image-picker";
import { Image } from "react-native";
import { saveBusinessDetails } from "../services/storage";
import { useEffect } from "react";
import { getBusinessDetails } from "../services/storage";

import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../theme/colors";
import { StatusBar } from "expo-status-bar";

export default function BusinessFormScreen({ navigation }) {
  const [ownerName, setOwnerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");
  const [gstNo, setGstNo] = useState("");
  const [signature, setSignature] = useState(null);


  useEffect(() => {
  loadBusinessData();
}, []);

const loadBusinessData = async () => {
  const data = await getBusinessDetails();

  if (!data) return;

  setBusinessName(data.businessName || "");
  setOwnerName(data.ownerName || "");
  setMobile(data.mobile || "");
  setLocation(data.location || "");
  setGstNo(data.gstNo || "");
  setSignature(data.signature || null);
};

const pickSignature = async () => {
  const result =
    await ImagePicker.launchImageLibraryAsync({
      mediaTypes:
        ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

  if (!result.canceled) {
    setSignature(result.assets[0].uri);
  }
};


const handleSave = async () => {

    if (
      !ownerName.trim() ||
      !businessName.trim() ||
      !mobile.trim() ||
      !location.trim() ||
      !signature
    ) {
      Alert.alert(
        "Validation Error",
        "कृपया सभी आवश्यक जानकारी भरें"
      );
      return;
    }


    if (mobile.length !== 10) {
        Alert.alert(
          "Validation Error",
          "मोबाइल नंबर 10 अंकों का होना चाहिए"
        );
        return;
      }

const businessData = {
  ownerName,
  businessName,
  mobile,
  email,
  location,
  gstNo,
  signature,
};
  await saveBusinessDetails(businessData);
  // console.log("SIGNATURE =>", businessData?.signature);

  navigation.navigate("Invoice");
};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <Text style={styles.heading}>व्यापार की जानकारी</Text>

        <Text style={styles.subHeading}>
          कृपया अपने व्यापार की जानकारी भरें
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>मालिक का नाम *</Text>
          <TextInput
            style={styles.input}
            placeholder="मालिक का नाम दर्ज करें"
            placeholderTextColor={Colors.placeholder}
            value={ownerName}
            onChangeText={setOwnerName}
          />

          <Text style={styles.label}>व्यापार का नाम *</Text>
          <TextInput
            style={styles.input}
            placeholder="व्यापार का नाम दर्ज करें"
            placeholderTextColor={Colors.placeholder}
            value={businessName}
            onChangeText={setBusinessName}
          />

          <Text style={styles.label}>मोबाइल नंबर *</Text>
          <TextInput
            style={styles.input}
            placeholder="मोबाइल नंबर दर्ज करें"
            placeholderTextColor={Colors.placeholder}
            keyboardType="phone-pad"
            value={mobile}
            onChangeText={setMobile}
          />

          <Text style={styles.label}>ईमेल</Text>
          <TextInput
            style={styles.input}
            placeholder="ईमेल दर्ज करें"
            placeholderTextColor={Colors.placeholder}
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />

          <Text style={styles.label}>पता / स्थान *</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="व्यापार का पता दर्ज करें"
            placeholderTextColor={Colors.placeholder}
            multiline
            value={location}
            onChangeText={setLocation}
          />

          <Text style={styles.label}>GST नंबर</Text>
          <TextInput
            style={styles.input}
            placeholder="GST नंबर दर्ज करें"
            placeholderTextColor={Colors.placeholder}
            value={gstNo}
            onChangeText={setGstNo}
          />

          <Text style={styles.label}>हस्ताक्षर *</Text>

         <TouchableOpacity
                style={styles.signatureBox}
                onPress={pickSignature}
              >
                {signature ? (
                  <Image
                    source={{ uri: signature }}
                    style={styles.signatureImage}
                    resizeMode="contain"
                  />
                ) : (
                  <>
                    <Ionicons
                      name="cloud-upload-outline"
                      size={28}
                      color={Colors.button}
                    />

                    <Text style={styles.signatureText}>
                      हस्ताक्षर अपलोड करें
                    </Text>
                  </>
                )}
              </TouchableOpacity>


        </View>

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>
            सहेजें और आगे बढ़ें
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
    paddingHorizontal: 20,
    paddingVertical:35
  },

  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.textDark,
    // marginTop: 35,
  },

  subHeading: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
    marginBottom: 20,
  },

  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 20,
    padding: 18,

    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,

    elevation: 4,
  },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.textDark,
    marginBottom: 8,
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    backgroundColor: "#fff",
  },

  multiline: {
    height: 60,
    textAlignVertical: "top",
    paddingTop: 12,
  },

  signatureBox: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: Colors.button,
    borderRadius: 14,
    height: 120,

    justifyContent: "center",
    alignItems: "center",

    marginTop: 5,
  },

  signatureText: {
    marginTop: 10,
    color: Colors.button,
    fontWeight: "600",
  },

  saveButton: {
    height: 58,
    backgroundColor: Colors.button,
    borderRadius: 16,

    justifyContent: "center",
    alignItems: "center",

    marginTop: 20,
  },

  saveButtonText: {
    color: Colors.textLight,
    fontSize: 16,
    fontWeight: "700",
  },
  signatureImage: {
  width: "100%",
  height: 100,
},
});