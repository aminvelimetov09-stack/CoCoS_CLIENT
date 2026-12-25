The native CI uses the Android SDK preinstalled on GitHub's Ubuntu runner.
It intentionally avoids android-actions/setup-android because that action's
automatic `sdkmanager tools` request is no longer a valid package in current
command-line-tools repositories. The workflow installs the exact NDK, platform,
and CMake versions directly with the runner's sdkmanager.
