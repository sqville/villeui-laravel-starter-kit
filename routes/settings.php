<?php

use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Auth\Middleware\RequirePassword;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth'])->group(function () {
    Route::redirect('settings', '/settings/profile');

    Route::get('settings/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [ProfileController::class, 'update'])->name('profile.update');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::delete('settings/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('settings/password', function () {
        return Inertia::render('settings.Password');
    })->name('user-password.edit');

    Route::put('settings/password', [SecurityController::class, 'update'])
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    Route::get('settings/two-factor', function (\Illuminate\Http\Request $request) {
        $user = $request->user();

        return Inertia::render('settings.TwoFactor', [
            'twoFactorEnabled' => method_exists($user, 'hasEnabledTwoFactorAuthentication')
                ? $user->hasEnabledTwoFactorAuthentication()
                : false,
            'requiresConfirmation' => \Laravel\Fortify\Features::optionEnabled(
                \Laravel\Fortify\Features::twoFactorAuthentication(),
                'confirm'
            ),
        ]);
    })->middleware(RequirePassword::class)->name('two-factor.show');

    Route::get('settings/appearance', function () {
        return Inertia::render('settings.Appearance');
    })->name('appearance.edit');

    Route::get('settings/security', [SecurityController::class, 'edit'])
        ->middleware(RequirePassword::class)
        ->name('security.edit');
});

Route::get('.well-known/passkey-endpoints', function () {
    return response()->json([
        'enroll' => route('security.edit'),
        'manage' => route('security.edit'),
    ]);
})->name('well-known.passkeys');
