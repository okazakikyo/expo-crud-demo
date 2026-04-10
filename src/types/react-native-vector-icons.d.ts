declare module 'react-native-vector-icons' {
  import { ComponentType } from 'react';

  export interface IconProps {
    name: string;
    size?: number;
    color?: string;
    style?: unknown;
  }

  export const Ionicons: ComponentType<IconProps>;
}
