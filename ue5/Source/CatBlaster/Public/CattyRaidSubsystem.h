#pragma once
#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "CattyRaidSubsystem.generated.h"
UCLASS()
class CATBLASTER_API UCattyRaidSubsystem : public UGameInstanceSubsystem {
GENERATED_BODY()
public:
UFUNCTION(BlueprintCallable, Category="Catty") int32 StartLives() const;
UFUNCTION(BlueprintCallable, Category="Catty") int32 MasteryStars(int32 Score, int32 Wave, int32 Lives) const;
};
