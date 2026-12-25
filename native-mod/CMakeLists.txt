cmake_minimum_required(VERSION 3.22)
project(cocos_native LANGUAGES CXX)
set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)

# Pin the exact Preloader revision bundled by LeviLauncher Android v1.7.8.
# This avoids C++ ABI mismatches between a release SDK and the runtime loader.
include(FetchContent)
FetchContent_Declare(
  preloader_android
  GIT_REPOSITORY https://github.com/LiteLDev/preloader-android.git
  GIT_TAG cc08b40a31471d3e2dedb267f5f17b28da2b0604
  SOURCE_SUBDIR cmake/preloader-sdk
)
FetchContent_MakeAvailable(preloader_android)
FetchContent_GetProperties(preloader_android)
add_library(cocos_native SHARED src/main.cpp src/CoCoSMod.cpp)
target_include_directories(cocos_native PRIVATE "${preloader_android_SOURCE_DIR}/include")
target_link_libraries(cocos_native PRIVATE preloader)
target_compile_options(cocos_native PRIVATE -fvisibility=hidden -fvisibility-inlines-hidden -Wall -Wextra -Wpedantic)
target_link_options(cocos_native PRIVATE "-Wl,-z,max-page-size=16384")
find_library(log-lib log REQUIRED)
target_link_libraries(cocos_native PRIVATE ${log-lib})
set_target_properties(cocos_native PROPERTIES OUTPUT_NAME "cocos_native")
