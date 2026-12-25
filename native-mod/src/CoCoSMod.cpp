#include "CoCoSMod.hpp"
#include <pl/ModMenu.hpp>

#include <string_view>

namespace cocos {
namespace {
constexpr std::string_view kBootstrapModule = "cocos.bootstrap";
constexpr std::string_view kOpenButton = "cocos.menu_button";

void onBootstrapToggle(std::string_view, bool) {
    // The bootstrap entry is a loader-integration diagnostic, not a gameplay feature.
}

void onMenuButton(std::string_view, pl::modmenu::ButtonEvent, float) {
    // Menu visibility control is not part of the published 0.2.2 SDK.
    // The native button proves runtime button registration without pretending
    // that an unsupported menu-opening API exists.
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
        pl::modmenu::ButtonBuilder(std::string(kOpenButton), "CoCoS_CLIENT button")
            .modId(mSelf.getId())
            .moduleId(std::string(kBootstrapModule))
            .label("C")
            .behavior(pl::modmenu::ButtonBehavior::Click)
            .onEvent(onMenuButton)
            .registerButton();

    mSelf.getLogger().info("CoCoS_CLIENT native UI registration: module={}, button={}",
                           moduleOk, buttonOk);
    return moduleOk && buttonOk;
}

bool CoCoSMod::disable() {
    pl::modmenu::unregisterButton(std::string(kOpenButton));
    pl::modmenu::unregisterModule(std::string(kBootstrapModule));
    return true;
}

bool CoCoSMod::unload() {
    mSelf.getLogger().info("CoCoS_CLIENT native mod unloaded");
    return true;
}
}
