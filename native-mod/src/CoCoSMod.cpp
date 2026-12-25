#include "CoCoSMod.hpp"
#include <pl/ModMenu.hpp>
#include <pl/ModMenuConfig.hpp>

#include <array>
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
    // Combat (18)
    {"kill_aura", "KillAura", "combat"},
    {"target_aim", "Target Aim", "combat"},
    {"aim_assist", "Aim Assist", "combat"},
    {"trigger_bot", "TriggerBot", "combat"},
    {"auto_clicker", "AutoClicker", "combat"},
    {"reach", "Reach", "combat"},
    {"hit_box", "HitBox", "combat"},
    {"criticals", "Criticals", "combat"},
    {"anti_knockback", "AntiKnockback", "combat"},
    {"velocity", "Velocity", "combat"},
    {"auto_totem", "AutoTotem", "combat"},
    {"auto_weapon", "AutoWeapon", "combat"},
    {"auto_shield", "AutoShield", "combat"},
    {"teams", "Teams", "combat"},
    {"target_hud", "Target HUD", "combat"},
    {"cps_counter", "CPS Counter", "combat"},
    {"hit_sounds", "Hit Sounds", "combat"},
    {"kill_effects", "Kill Effects", "combat"},

    // Movement (17)
    {"elytra_fly", "Elytra Fly", "movement"},
    {"elytra_target", "Elytra Target", "movement"},
    {"fly", "Fly", "movement"},
    {"speed", "Speed", "movement"},
    {"sprint", "Sprint", "movement"},
    {"long_jump", "Long Jump", "movement"},
    {"high_jump", "High Jump", "movement"},
    {"step", "Step", "movement"},
    {"spider", "Spider", "movement"},
    {"no_slow", "NoSlow", "movement"},
    {"air_jump", "Air Jump", "movement"},
    {"safe_walk", "Safe Walk", "movement"},
    {"jesus", "Jesus", "movement"},
    {"bunny_hop", "Bunny Hop", "movement"},
    {"glide", "Glide", "movement"},
    {"auto_sprint", "Auto Sprint", "movement"},
    {"motion_control", "Motion Control", "movement"},

      // Visuals (21) — catalog entries remain disabled until native rendering hooks are verified.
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

  // Render (14)
    {"esp", "ESP", "render"},
    {"player_esp", "Player ESP", "render"},
    {"entity_esp", "Entity ESP", "render"},
    {"tracers", "Tracers", "render"},
    {"nametags", "NameTags", "render"},
    {"health_esp", "Health ESP", "render"},
    {"item_esp", "Item ESP", "render"},
    {"chams", "Chams", "render"},
    {"fullbright", "FullBright", "render"},
    {"xray", "X-Ray", "render"},
    {"night_vision", "Night Vision", "render"},
    {"freecam", "FreeCam", "render"},
    {"camera_clip", "Camera Clip", "render"},
    {"waypoints", "Waypoints", "render"},

    // Player (9)
    {"auto_eat", "Auto Eat", "player"},
    {"auto_armor", "Auto Armor", "player"},
    {"auto_tool", "Auto Tool", "player"},
    {"auto_respawn", "Auto Respawn", "player"},
    {"inventory_manager", "Inventory Manager", "player"},
    {"fast_place", "Fast Place", "player"},
    {"fast_break", "Fast Break", "player"},
    {"auto_fish", "Auto Fish", "player"},
    {"chest_stealer", "Chest Stealer", "player"},

    // World (8)
    {"anti_afk", "AntiAFK", "world"},
    {"auto_reconnect", "Auto Reconnect", "world"},
    {"chat_translator", "Chat Translator", "world"},
    {"spammer", "Spammer", "world"},
    {"discord_rpc", "Discord RPC", "world"},
    {"client_branding", "Client Branding", "world"},
    {"config_manager", "Config Manager", "world"},
    {"module_manager", "Module Manager", "world"},
}};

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
        node.description = "Not connected yet — this entry is not an active gameplay feature.";
        node.type = pl::modmenu::ConfigControlTypeV2::Info;
        node.disabled = true;
        schema.node(std::move(node));
    }

    const std::string json = schema.toJson();
    return pl::modmenu::setConfigSchemaJson(kClientModule, json);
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

    const bool buttonOk =
        settingsOk &&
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
