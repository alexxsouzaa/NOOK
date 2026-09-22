import React from 'react';
import { router } from 'expo-router';
import { Drops } from 'reicon-react-native';
import { WelcomeScreenV2 } from '../../src/components/blocks/welcome-v2';

export default function WelcomeScreen() {
  return (
    <WelcomeScreenV2
      logo={<Drops size={46} color="#ffffff" />}
      title="Bem-vindo ao AquaMonitor"
      subtitle="Monitore seus aquários de forma simples e eficiente. Acompanhe parâmetros, registre medições e mantenha seus peixes saudáveis."
      actionLabel="Começar"
      onActionPress={() => router.push('/(onboarding)/aquarium-setup')}
      footerPrompt="Já tem uma conta?"
      footerActionLabel="Entrar"
      onFooterPress={() => router.push('/(auth)/login')}
      legalPrefix="Ao continuar, você concorda com os"
      termsLabel="Termos de Uso"
      legalSeparator="e a"
      privacyLabel="Política de Privacidade"
      legalSuffix="."
    />
  );
}
