#pragma once
#include <pl/Mod.hpp>

namespace cocos {
class CoCoSMod {
public:
    static CoCoSMod& instance();
    CoCoSMod();
    ll::mod::NativeMod& getSelf() const { return mSelf; }
    bool load();
    bool enable();
    bool disable();
    bool unload();
private:
    ll::mod::NativeMod& mSelf;
};
}
