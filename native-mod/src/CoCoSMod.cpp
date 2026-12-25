#include "CoCoSMod.hpp"
#include <pl/ModMenu.hpp>
#include <pl/ModMenuConfig.hpp>

#include <array>
#include <algorithm>
#include <cstdlib>
#include <vector>
#include <string>
#include <string_view>
#include <utility>

namespace cocos {
namespace {
constexpr std::string_view kClientModule = "cocos.client";
constexpr std::string_view kSettingsModule = "cocos.settings";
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

struct FeatureInfo {
    const char* id;
    const char* title;
    const char* category;
};

constexpr std::array<FeatureInfo, 87> kFeatures{{
    // combat (18)
    {"kill_aura", "KillAura", "combat"},
    {"trigger_bot", "TriggerBot", "combat"},
    {"auto_totem", "AutoTotem", "combat"},
    {"teams", "Teams", "combat"},
    {"target_hud", "Target HUD", "combat"},
    {"dps_meter", "DPS Meter", "combat"},
    {"combat_log", "Combat Log", "combat"},
    {"combo_counter", "Combo Counter", "combat"},
    {"target_streak", "Target Streak", "combat"},
    {"hit_rhythm", "Hit Rhythm", "combat"},
    {"damage_tracker", "Damage Tracker", "combat"},
    {"damage_taken", "Damage Taken", "combat"},
    {"kill_counter", "Kill Counter", "combat"},
    {"death_counter", "Death Counter", "combat"},
    {"crystal_aura", "Crystal Aura", "combat"},
    {"immortality", "Immortality", "combat"},
    {"damage_boost", "Damage Boost", "combat"},
    {"low_health_alert", "Low Health Alert", "combat"},

    // movement (17)
    {"elytra_target", "Elytra Target", "movement"},
    {"speed", "Speed", "movement"},
    {"high_jump", "High Jump", "movement"},
    {"click_tp", "Click TP", "movement"},
    {"speedometer", "Speedometer", "movement"},
    {"session_timer", "Session Timer", "movement"},
    {"slow_falling", "Slow Falling", "movement"},
    {"water_breathing", "Water Breathing", "movement"},
    {"strength", "Strength", "movement"},
    {"resistance", "Resistance", "movement"},
    {"elytra_fly", "Elytra Fly", "movement"},
    {"fly", "Fly", "movement"},
    {"sprint", "Sprint", "movement"},
    {"long_jump", "Long Jump", "movement"},
    {"step", "Step", "movement"},
    {"spider", "Spider", "movement"},
    {"no_slow", "NoSlow", "movement"},

    // render (14)
    {"hud", "HUD", "render"},
    {"health_hud", "Health HUD", "render"},
    {"dimension_hud", "Dimension HUD", "render"},
    {"position_hud", "Position HUD", "render"},
    {"radar", "Radar", "render"},
    {"compass_hud", "Compass HUD", "render"},
    {"health_esp", "Health ESP", "render"},
    {"waypoints", "Waypoints", "render"},
    {"loot_radar", "Loot Radar", "render"},
    {"entity_counter", "Entity Counter", "render"},
    {"night_vision", "Night Vision", "render"},
    {"freecam", "FreeCam", "render"},
    {"camera_clip", "Camera Clip", "render"},
    {"esp", "ESP", "render"},

    // visuals (21)
    {"custom_crosshair", "Custom Crosshair", "visuals"},
    {"hit_color", "Hit Color", "visuals"},
    {"damage_indicator", "Damage Indicator", "visuals"},
    {"hit_particles", "Hit Particles", "visuals"},
    {"nametags_visual", "NameTags", "visuals"},
    {"item_physics", "Item Physics", "visuals"},
    {"view_model", "View Model", "visuals"},
    {"motion_blur", "Motion Blur", "visuals"},
    {"fullbright_visual", "FullBright", "visuals"},
    {"no_fog", "No Fog", "visuals"},
    {"fog_color", "Fog Color", "visuals"},
    {"time_changer", "Time Changer", "visuals"},
    {"weather_changer", "Weather Changer", "visuals"},
    {"chunk_borders", "Chunk Borders", "visuals"},
    {"light_overlay", "Light Overlay", "visuals"},
    {"tnt_timer", "TNT Timer", "visuals"},
    {"zoom", "Zoom", "visuals"},
    {"freelook_visual", "Freelook", "visuals"},
    {"block_outline", "Block Outline", "visuals"},
    {"breadcrumbs", "Breadcrumbs", "visuals"},
    {"attack_animation", "Attack Animation", "visuals"},

    // player (9)
    {"auto_armor", "Auto Armor", "player"},
    {"armor_status", "Armor Status", "player"},
    {"totem_counter", "Totem Counter", "player"},
    {"inventory_hud", "Inventory HUD", "player"},
    {"entity_inspector", "Entity Inspector", "player"},
    {"auto_eat", "Auto Eat", "player"},
    {"auto_tool", "Auto Tool", "player"},
    {"auto_respawn", "Auto Respawn", "player"},
    {"inventory_manager", "Inventory Manager", "player"},

    // world (8)
    {"break_counter", "Break Counter", "world"},
    {"block_inspector", "Block Inspector", "world"},
    {"player_counter", "Player Counter", "world"},
    {"anti_afk", "AntiAFK", "world"},
    {"auto_reconnect", "Auto Reconnect", "world"},
    {"chat_translator", "Chat Translator", "world"},
    {"config_manager", "Config Manager", "world"},
    {"module_manager", "Module Manager", "world"},

}};;

bool registerFeatureCatalog() {
    pl::modmenu::ConfigSchemaBuilder schema;
    schema.category("combat", "Combat", "Combat modules");
    schema.category("movement", "Movement", "Movement modules");
    schema.category("render", "Render", "Entity and world rendering modules");
    schema.category("visuals", "Visuals", "HUD, effects, and attack animation options");
    schema.category("player", "Player", "Player and inventory modules");
    schema.category("world", "World", "World and utility modules");
    schema.defaultCategory("combat");

    for (const auto& feature : kFeatures) {
        pl::modmenu::ConfigNodeV2 node;
        node.id = feature.id;
        node.category = feature.category;
        node.title = feature.title;
        if (std::string_view(feature.id) == "custom_crosshair") {
            node.description = "Implemented by the native Custom Crosshair module. Adjust size, center gap, and thickness in its module settings.";
            node.type = pl::modmenu::ConfigControlTypeV2::Info;
            node.disabled = false;
        } else {
            node.description = "Not connected yet — this entry is not an active gameplay feature.";
            node.type = pl::modmenu::ConfigControlTypeV2::Info;
            node.disabled = true;
        }
        schema.node(std::move(node));
    }

    const std::string json = schema.toJson();
    return pl::modmenu::setConfigSchemaJson(kClientModule, json);
}


// Native HUD crosshair: four cyan rectangles centered on the active HUD surface.
// The overlay renderer keeps these commands visible without polling the game.
bool gCrosshairEnabled = true;
int gCrosshairSize = 8;
int gCrosshairGap = 4;
int gCrosshairThickness = 2;
constexpr std::string_view kCrosshairModule = "cocos.crosshair";

void refreshCrosshair() {
    if (!gCrosshairEnabled) {
        pl::modmenu::submitDrawCommands(kCrosshairModule, {});
        return;
    }
    const auto surface = pl::modmenu::getHudSurfaceSize();
    if (surface.width <= 0.0f || surface.height <= 0.0f) return;

    const float cx = surface.width * 0.5f;
    const float cy = surface.height * 0.5f;
    const float size = static_cast<float>(std::clamp(gCrosshairSize, 4, 24));
    const float gap = static_cast<float>(std::clamp(gCrosshairGap, 1, 12));
    const float thick = static_cast<float>(std::clamp(gCrosshairThickness, 1, 5));
    constexpr std::uint32_t cyan = 0xFF35E8FF;

    std::vector<pl::modmenu::DrawCommand> commands;
    commands.reserve(4);
    auto rect = [&](float x, float y, float w, float h) {
        pl::modmenu::DrawCommand command{};
        command.type = pl::modmenu::DrawCommandType::RectFilled;
        command.x = x;
        command.y = y;
        command.w = w;
        command.h = h;
        command.color = cyan;
        commands.push_back(std::move(command));
    };
    rect(cx - thick * 0.5f, cy - gap - size, thick, size);
    rect(cx - thick * 0.5f, cy + gap, thick, size);
    rect(cx - gap - size, cy - thick * 0.5f, size, thick);
    rect(cx + gap, cy - thick * 0.5f, size, thick);
    pl::modmenu::submitDrawCommands(kCrosshairModule, commands);
}

bool registerCrosshairModule(const std::string& modId) {
    return pl::modmenu::ModuleBuilder(std::string(kCrosshairModule), "Custom Crosshair")
        .modId(modId)
        .description("Native centered crosshair overlay with adjustable size, gap, and thickness.")
        .defaultEnabled(true)
        .config("size", "Size", pl::modmenu::ConfigType::SliderInt, "8", "4", "24")
        .config("gap", "Center Gap", pl::modmenu::ConfigType::SliderInt, "4", "1", "12")
        .config("thickness", "Thickness", pl::modmenu::ConfigType::SliderInt, "2", "1", "5")
        .onToggle([](std::string_view, bool enabled) {
            gCrosshairEnabled = enabled;
            refreshCrosshair();
        })
        .onConfigChanged([](std::string_view, std::string_view key, std::string_view value) {
            const int parsed = std::atoi(std::string(value).c_str());
            if (key == "size") gCrosshairSize = std::clamp(parsed, 4, 24);
            else if (key == "gap") gCrosshairGap = std::clamp(parsed, 1, 12);
            else if (key == "thickness") gCrosshairThickness = std::clamp(parsed, 1, 5);
            refreshCrosshair();
        })
        .registerModule();
}

bool registerSettingsModule(const std::string& modId) {
    return pl::modmenu::ModuleBuilder(std::string(kSettingsModule), "CoCoS Settings")
        .modId(modId)
        .description("Enable or disable the floating coconut button.")
        .defaultEnabled(true)
        .registerModule();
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
        pl::modmenu::ModuleBuilder(std::string(kClientModule), "CoCoS_CLIENT")
            .modId(mSelf.getId())
            .description("CoCoS_CLIENT feature catalog. Entries stay inactive until their gameplay implementation is ready.")
            .defaultEnabled(true)
            .registerModule();

    const bool schemaOk = moduleOk && registerFeatureCatalog();
    const bool settingsOk = schemaOk && registerSettingsModule(mSelf.getId());
    const bool crosshairOk = settingsOk && registerCrosshairModule(mSelf.getId());
    refreshCrosshair();

    const bool buttonOk =
        crosshairOk &&
        pl::modmenu::ButtonBuilder(std::string(kOpenButton), "CoCoS_CLIENT")
            .modId(mSelf.getId())
            .moduleId(std::string(kSettingsModule))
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

    mSelf.getLogger().info(
        "CoCoS_CLIENT native UI registration: module={}, schema={}, settings={}, button={}, feature_entries={}",
        moduleOk, schemaOk, settingsOk, buttonOk, kFeatures.size());
    if (!buttonOk) {
        // Roll back successful registrations so failed enable leaves no partial UI.
        if (crosshairOk) pl::modmenu::unregisterModule(kCrosshairModule);
        if (settingsOk) pl::modmenu::unregisterModule(kSettingsModule);
        if (schemaOk) pl::modmenu::clearConfigSchema(kClientModule);
        if (moduleOk) pl::modmenu::unregisterModule(kClientModule);
        mSelf.getLogger().error("CoCoS_CLIENT native UI enable failed; partial registrations removed");
        return false;
    }
    return true;
}

bool CoCoSMod::disable() {
    pl::modmenu::unregisterButton(kOpenButton);
    pl::modmenu::submitDrawCommands(kCrosshairModule, {});
    pl::modmenu::unregisterModule(kCrosshairModule);
    pl::modmenu::unregisterModule(kSettingsModule);
    pl::modmenu::clearConfigSchema(kClientModule);
    pl::modmenu::unregisterModule(kClientModule);
    return true;
}

bool CoCoSMod::unload() {
    mSelf.getLogger().info("CoCoS_CLIENT native mod unloaded");
    return true;
}
}
