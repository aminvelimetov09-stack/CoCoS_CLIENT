plugins { id("com.android.application") }
dependencies { implementation("androidx.core:core:1.15.0") }
android {
 namespace = "com.cocos.client"
 compileSdk = 35
 defaultConfig { applicationId = "com.cocos.client"; minSdk = 23; targetSdk = 35; versionCode = 2; versionName = "2.0.1-cyan" }
 buildFeatures { buildConfig = true }
 compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
