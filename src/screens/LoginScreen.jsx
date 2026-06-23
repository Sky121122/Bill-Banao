import React from "react";
import {
  View,
  Text,
  Alert,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  KeyboardAvoidingViewComponent,
} from "react-native";
import {
  useState,
  useEffect,
} from "react";
import { auth } from "../firebase/firebaseConfig";
import { getBusinessDetails } from "../services/storage";

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
} from "firebase/auth";

import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../theme/colors";

export default function LoginScreen({ navigation }) {


  const [email, setEmail] = useState("");

const [password, setPassword] = useState("");

const [isLogin, setIsLogin] = useState(true);
  

useEffect(() => {
  const unsubscribe =
    onAuthStateChanged(
      auth,
      async (user) => {
        if (user) {
          const data =
            await getBusinessDetails();

          if (data) {
            navigation.replace(
              "Invoice"
            );
          } else {
            navigation.replace(
              "BusinessForm"
            );  
          }
        }
      }
    );

  return unsubscribe;
}, []);

  const handleAuth = async () => {
  try {
    if (
      !email.trim() ||
      !password.trim()
    ) {
      Alert.alert(
        "Error",
        "Email और Password भरें"
      );
      return;
    }

    if (isLogin) {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    } else {
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
    }
  } catch (error) {
    Alert.alert(
      "Error",
      error.message
    );
  }
};



  return (
    <SafeAreaView style={styles.container}>
       
      <View style={styles.topSection}>
        <View style={styles.logoContainer}>
    
              <Image style={styles.iconLogo} source={require("../../assets/icon.png")} />

        </View>

        <Text style={styles.appName}>Bill Banao</Text>

        <Text style={styles.tagline}>
          अपने व्यापार के लिए स्मार्ट बिलिंग समाधान
        </Text>

        <Text style={styles.description}>
          ग्राहकों के लिए पेशेवर बिल बनाएं, PDF साझा करें,
          प्रिंट करें और अपने सभी बिलों का इतिहास सुरक्षित रखें।
        </Text>
      </View>
      
<KeyboardAvoidingView 
  behavior={Platform.OS === "ios" ? "padding" : "padding"}
>
 
      <View style={styles.bottomSection}>
                           <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor={Colors.placeholder}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                          />

                          <TextInput
                            style={styles.input}
                            placeholder="Password"
                              placeholderTextColor={Colors.placeholder}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                          />

                          <TouchableOpacity
                            style={styles.googleButton}
                            onPress={handleAuth}
                          >
                            <Text style={styles.googleButtonText}>
                              {isLogin
                                ? "Login"
                                : "Register"}
                            </Text>
                          </TouchableOpacity>

                          <TouchableOpacity
                            onPress={() =>
                              setIsLogin(!isLogin)
                            }
                          >
                            <Text
                              style={{
                                textAlign: "center",
                                marginTop: 15,
                              }}
                            >
                              {isLogin
                                ? "New User? रजिस्टर करें"
                                : "Already Registered? लॉगिन करें"}
                            </Text>
                          </TouchableOpacity>

                          <Text style={styles.footerText}>
                            लॉगिन करके आप ऐप का उपयोग प्रारंभ कर सकते हैं
                          </Text>
      </View>
</KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: "space-between",
    paddingHorizontal: 25,
    paddingVertical: 40,
  },

  topSection: {
    alignItems: "center",
    marginTop: 60,
  },

  logoContainer: {
    width: 150,
    height: 150,
    borderRadius: 35,
    backgroundColor: Colors.cardBg,
    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 5,
  },

  iconLogo:{
      height:"100%",
      width:"100%",
      borderRadius:12,
  },

  appName: {
    fontSize: 36,
    fontWeight: "700",
    color: Colors.textDark,
    marginTop: 25,
  },

  tagline: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.button,
    marginTop: 10,
    textAlign: "center",
  },

  description: {
    marginTop: 18,
    fontSize: 15,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 15,
  },

  bottomSection: {
    // marginBottom: -100,
  },

  input: {
  backgroundColor: "#fff",
  color:"#fff",
  height: 55,
  borderRadius: 15,
  paddingHorizontal: 15,
  marginBottom: 12,
  borderWidth: 1,
  borderColor: "#ddd",
},

  googleButton: {
    height: 60,
    backgroundColor: "#fff",
    borderRadius: 18,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,

    elevation: 4,
  },

  googleButtonText: {
    marginLeft: 12,
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textDark,
  },

  footerText: {
    textAlign: "center",
    marginTop: 15,
    color: "#777",
    fontSize: 13,
  },
});