import { AppRouter } from './routes/route';
import { useGameAudio } from './hooks/use-game-audio';
import { useGamepadInput } from './hooks/use-gamepad-input';
import { useKeyboardInput } from './hooks/use-keyboard-input';

export function App() {
  useKeyboardInput();
  useGamepadInput();
  useGameAudio();

  return <AppRouter />;
}
