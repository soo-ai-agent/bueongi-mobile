import { registerRootComponent } from 'expo';
import App from './App';
import { defineBackgroundTask } from './src/share/api/backgroundShareLocation';

defineBackgroundTask();
registerRootComponent(App);
