plugins { id("com.android.application") }
android {
 namespace = "com.cocos.client"
 compileSdk = 35
 defaultConfig { applicationId = "com.cocos.client"; minSdk = 23; targetSdk = 35; versionCode = 1; versionName = "2.0-cyan" }
 compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
