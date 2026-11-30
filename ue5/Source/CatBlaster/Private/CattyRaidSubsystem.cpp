#include "CattyRaidSubsystem.h"
#include "CattyKernel.h"
int32 UCattyRaidSubsystem::StartLives() const { return (int32)catty_start_lives(); }
int32 UCattyRaidSubsystem::MasteryStars(int32 Score, int32 Wave, int32 Lives) const {
return (int32)catty_mastery_stars((unsigned)FMath::Max(0,Score),(unsigned)FMath::Max(0,Wave),(unsigned)FMath::Max(0,Lives)); }
