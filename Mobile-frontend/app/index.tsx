import React from "react";
import { useAuth } from "@clerk/clerk-expo";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { Redirect, router } from "expo-router";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";

const { width, height } = Dimensions.get("window");

export default function WelcomeScreen() {
  const { isSignedIn } = useAuth();

  if (isSignedIn) {
    return <Redirect href="/(tabs)/home" />;
  }

  const handleLogin = () => {
    // Navigate to login screen
    router.push("/auth/login");
  };

  const handleSignUp = () => {
    // Navigate to sign up screen
    router.push("/auth/signup");
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {/* Logo and Brand Section */}
      <View style={styles.logoSection}>
        <View style={styles.logoContainer}>
          {/* <Image
            source={require("@/assets/images/campus-book-swap-logo.png")}
            style={styles.logo}
            contentFit="contain"
          /> */}
          <FontAwesome6 name="book-open" size={24 + 48} color="#FFB730" />
        </View>

        <Text style={styles.brandText}>CAMPUSBOOKSWAP</Text>
        <Text style={styles.tagline}>swap. share. save. learn together</Text>
      </View>

      {/* Welcome Content */}
      <View style={styles.contentSection}>
        <View style={styles.welcomeContainer}>
          <Text style={styles.welcomeTitle}>Welcome to CampusBookSwap</Text>
          <Text style={styles.welcomeSubtitle}>
            The easiest way to buy, sell, and exchange textbooks with your
            fellow students.
          </Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Pressable
            style={styles.loginButton}
            onPress={handleLogin}
            android_ripple={{ color: "rgba(255, 255, 255, 0.2)" }}
          >
            <Text style={styles.loginButtonText}>LOGIN</Text>
          </Pressable>

          <Pressable
            style={styles.signUpButton}
            onPress={handleSignUp}
            android_ripple={{ color: "rgba(138, 43, 226, 0.1)" }}
          >
            <Text style={styles.signUpButtonText}>SIGN UP</Text>
          </Pressable>
        </View>
      </View>

      {/* Decorative Stars */}
      <View style={[styles.star, styles.starTopLeft]}>
        <Text style={styles.starText}>✦</Text>
      </View>
      <View style={[styles.star, styles.starTopRight]}>
        <Text style={styles.starText}>✦</Text>
      </View>
      <View style={[styles.star, styles.starBottomLeft]}>
        <Text style={styles.starText}>✦</Text>
      </View>
      <View style={[styles.star, styles.starBottomRight]}>
        <Text style={styles.starText}>✦</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF", // White background as requested
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  logoSection: {
    flex: 0.6,
    alignItems: "center",
    justifyContent: "center",
  },
  logoContainer: {
    width: 120,
    height: 120,
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF", // White background
    borderRadius: 10,
  },
  logoPlaceholder: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  logoIcon: {
    fontSize: 60,
    color: "#FFA500", // Orange color
  },
  logoIconPen: {
    fontSize: 24,
    position: "absolute",
    bottom: 5,
    right: -5,
    color: "#FFA500", // Orange color
  },
  logo: {
    width: "100%",
    height: "100%",
    backgroundColor: "#FFFFFF", // White background
  },
  brandText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#FFA500", // Orange color
    letterSpacing: 2,
    marginBottom: 8,
    textAlign: "center",
  },
  tagline: {
    fontSize: 14,
    color: "#FFA500", // Orange color
    fontStyle: "italic",
    textAlign: "center",
    letterSpacing: 1,
  },
  contentSection: {
    flex: 0.4,
    justifyContent: "space-between",
  },
  welcomeContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FFA500", // Orange color from logo
    textAlign: "center",
    marginBottom: 16,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  buttonContainer: {
    gap: 16,
  },
  loginButton: {
    backgroundColor: "#FFA500", // Orange color
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#FFA500",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 1,
  },
  signUpButton: {
    backgroundColor: "transparent",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#8A2BE2",
  },
  signUpButtonText: {
    color: "#8A2BE2",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 1,
  },
  star: {
    position: "absolute",
  },
  starTopLeft: {
    top: 80,
    left: 40,
  },
  starTopRight: {
    top: 80,
    right: 40,
  },
  starBottomLeft: {
    bottom: 120,
    left: 40,
  },
  starBottomRight: {
    bottom: 120,
    right: 40,
  },
  starText: {
    fontSize: 20,
    color: "#FFA500", // Orange stars
    opacity: 0.8,
  },
});
