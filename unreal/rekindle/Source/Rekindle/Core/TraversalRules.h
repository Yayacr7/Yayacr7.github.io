#pragma once

// How the hero moves, as plain numbers and formulas. Centimetres and seconds.
// Tests/story_rules_test.cpp proves the climb from the street to the rooftops is possible with them.

#include "Core/WorldMemoryMath.h"

namespace Traversal
{
	using WorldMemory::Clamp01;
	using WorldMemory::MaxF;
	using WorldMemory::MinF;

	struct FTuning
	{
		float Gravity = 980.f * 1.4f;
		float WalkSpeed = 480.f, SprintSpeed = 1050.f, CrouchSpeed = 230.f;
		// Hold jump to charge. A tap is a normal jump.
		float JumpSpeed = 640.f, LeapSpeed = 1500.f, LeapForward = 750.f, ChargeTime = 0.45f;
		// Along a wall: gravity nearly off. Straight up a wall: speed fades until you slip.
		float WallRunSpeed = 1150.f, WallRunTime = 1.6f, WallRunMinSpeed = 450.f;
		float WallClimbSpeed = 1250.f, WallClimbTime = 1.5f;
		float WallJumpOut = 620.f, WallJumpUp = 860.f;
		// Over the top edge of a wall.
		float MantleUp = 560.f, MantleForward = 420.f;
		float DashSpeed = 2300.f, DashTime = 0.18f;
		// A surge makes you faster for a moment: the risky button is also the fun one.
		float BoostTime = 3.5f, BoostScale = 1.3f;
		float HeavyLandingSpeed = 1700.f;
	};

	inline float LeapUp(const FTuning& T, float Held) { return T.JumpSpeed + (T.LeapSpeed - T.JumpSpeed) * WorldMemory::SmoothStep01(Held / T.ChargeTime); }
	inline float Apex(const FTuning& T, float UpSpeed) { return UpSpeed * UpSpeed / (2.f * T.Gravity); }
	inline float ClimbSpeedAt(const FTuning& T, float Time) { const float K = Clamp01(Time / T.WallClimbTime); return T.WallClimbSpeed * (1.f - K * K); }
	inline float ClimbHeight(const FTuning& T) { return T.WallClimbSpeed * T.WallClimbTime * 2.f / 3.f; }
	inline float AirTime(const FTuning& T, float UpSpeed, float Drop) { return (UpSpeed + std::sqrt(UpSpeed * UpSpeed + 2.f * T.Gravity * MaxF(Drop, 0.f))) / T.Gravity; }

	// Wider and further back the faster you go.
	inline float CameraFov(float Base, float Speed, float Kick) { return Base + 22.f * WorldMemory::SmoothStep01((Speed - 500.f) / 1900.f) + Kick; }
	inline float CameraArm(float Base, float Speed) { return Base + 230.f * WorldMemory::SmoothStep01((Speed - 500.f) / 1900.f); }
}
