<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword as BaseResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class ResetPasswordNotification extends BaseResetPassword
{
    public function toMail($notifiable): MailMessage
    {
        $frontendUrl = rtrim((string) config('app.frontend_url', 'http://localhost:5173'), '/');
        $url = $frontendUrl.'/reset-password?token='.rawurlencode($this->token).'&email='.rawurlencode($notifiable->email);

        return (new MailMessage)
            ->subject('Réinitialisation de votre mot de passe MYFINANCE')
            ->line('Vous avez demandé la réinitialisation de votre mot de passe.')
            ->action('Réinitialiser mon mot de passe', $url)
            ->line('Ce lien expire dans 60 minutes et ne peut être utilisé qu’une fois.')
            ->line('Si vous n’avez pas demandé cette réinitialisation, ignorez cet e-mail.');
    }
}
