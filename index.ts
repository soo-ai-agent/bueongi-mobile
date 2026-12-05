import { registerRootComponent } from 'expo';
import App from './App';
import { defineBackgroundShareLocationTask } from './src/share/api/backgroundShareLocation';

defineBackgroundShareLocationTask();
registerRootComponent(App);
