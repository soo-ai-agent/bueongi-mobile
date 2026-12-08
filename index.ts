import { registerRootComponent } from 'expo';
import App from './App';
import { addBackgroundTask } from './src/share/api/backgroundShareLocation';

addBackgroundTask();
registerRootComponent(App);
