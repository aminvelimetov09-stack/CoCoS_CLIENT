plugins { id("com.android.application") }
dependencies { implementation("androidx.core:core:1.15.0") }
android {
 namespace = "com.cocos.client"
 compileSdk = 35
 val expectedCert = providers.gradleProperty("COCOS_SIGNING_CERT_SHA256").orElse(providers.environmentVariable("COCOS_SIGNING_CERT_SHA256")).getOrElse("")
 defaultConfig {
  applicationId = "com.cocos.client"; minSdk = 23; targetSdk = 35; versionCode = 3; versionName = "2.0.2-cyan"
  buildConfigField("String", "EXPECTED_SIGNING_CERT_SHA256", "\"$expectedCert\"")
 }
 buildFeatures { buildConfig = true }
 compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
