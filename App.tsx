import { StatusBar } from "expo-status-bar";
import { NativeRouter } from "react-router-native";
import { type ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import Main from "./src/components/Main/Main";

const App = (): ReactElement => {
    return (
        <SafeAreaProvider>
            <StatusBar style="dark" />

            <NativeRouter future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
                <Main />
            </NativeRouter>
        </SafeAreaProvider>
    );
};

export default App;
