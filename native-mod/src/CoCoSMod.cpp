#include "CoCoSMod.hpp"
#include <pl/ModMenu.hpp>

#include <string_view>

namespace cocos {
namespace {
constexpr std::string_view kBootstrapModule = "cocos.bootstrap";
constexpr std::string_view kOpenButton = "cocos.menu_button";

// Vector icon is packaged with the native registration, so it does not depend
// on an Android SYSTEM_ALERT_WINDOW overlay or an external image file.
constexpr char kCoconutIcon[] = R"svg(
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <path d="M28 18C20 8 12 9 7 12c8 1 12 6 14 12M32 17C31 6 38 2 45 3c-6 5-8 10-7 17M37 19c3-9 12-11 19-7-8 2-11 6-12 12" fill="#35E8FF"/>
  <path d="M10 35c0-13 10-22 23-22s22 9 22 22c0 14-10 23-23 23S10 49 10 35Z" fill="#8B5A36" stroke="#35E8FF" stroke-width="3"/>
  <path d="M18 35c2-8 8-13 15-13s13 5 15 13c-2 10-8 16-15 16s-13-6-15-16Z" fill="#C58A55"/>
  <circle cx="25" cy="35" r="2.4" fill="#4B2C1A"/><circle cx="39" cy="35" r="2.4" fill="#4B2C1A"/>
  <path d="M27 43c3 3 7 3 10 0" fill="none" stroke="#4B2C1A" stroke-width="2.5" stroke-linecap="round"/>
</svg>
)svg";

void onBootstrapToggle(std::string_view, bool) {
    // Loader integration diagnostic only; not a gameplay feature.
}

void onMenuButton(std::string_view, pl::modmenu::ButtonEvent event, float) {
    if (event == pl::modmenu::ButtonEvent::Click) {
        pl::modmenu::requestOpenMenu();
    }
}
}

CoCoSMod& CoCoSMod::instance() {
    static CoCoSMod mod;
    return mod;
}

CoCoSMod::CoCoSMod() : mSelf(*ll::mod::NativeMod::current()) {}

bool CoCoSMod::load() {
    mSelf.getLogger().info("CoCoS_CLIENT native loader entry loaded");
    return true;
}

bool CoCoSMod::enable() {
    const bool moduleOk =
        pl::modmenu::ModuleBuilder(std::string(kBootstrapModule), "CoCoS_CLIENT")
            .modId(mSelf.getId())
            .description("Native loader integration check. Not a gameplay module.")
            .defaultEnabled(true)
            .onToggle(onBootstrapToggle)
            .registerModule();

    const bool buttonOk =
        moduleOk &&
        pl::modmenu::ButtonBuilder(std::string(kOpenButton), "CoCoS_CLIENT")
            .modId(mSelf.getId())
            .moduleId(std::string(kBootstrapModule))
            .label("C")
            .svgIcon(kCoconutIcon, true)
            .stylePreset(pl::modmenu::ButtonStylePreset::Accent)
            .styleColors(0xFF102638, 0xFF006B86, 0xFF35E8FF)
            .textColor(0xFFFFFFFF)
            .activeTextColor(0xFFFFFFFF)
            .behavior(pl::modmenu::ButtonBehavior::Click)
            .defaultVisible(true)
            .onEvent(onMenuButton)
            .registerButton();

    mSelf.getLogger().info("CoCoS_CLIENT native UI registration: module={}, button={}",
                           moduleOk, buttonOk);
    return moduleOk && buttonOk;
}

bool CoCoSMod::disable() {
    pl::modmenu::unregisterButton(kOpenButton);
    pl::modmenu::unregisterModule(kBootstrapModule);
    return true;
}

bool CoCoSMod::unload() {
    mSelf.getLogger().info("CoCoS_CLIENT native mod unloaded");
    return true;
}
}
