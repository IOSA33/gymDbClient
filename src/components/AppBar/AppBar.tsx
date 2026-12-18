import { View, StyleSheet } from "react-native";
import { type ReactElement } from "react";

import theme from "../../theme";
import AppBarTab from "./AppBarTab";
import Svg, { Path } from "react-native-svg";
import Text from "../Tools/Text";

const styles = StyleSheet.create({
    container: {
        backgroundColor: theme.colors.AppBarBackground,
        flexDirection: "row",
        justifyContent: "center",
    },
});

const AppBar = (): ReactElement => {
    return (
        <View style={styles.container}>
            <AppBarTab LinkTo="/infomainpage">
                <View style={{ alignItems: "center" }}>
                    <Svg viewBox="0 -960 960 960" width={20} height={20} fill={theme.colors.MainButtonBackground}>
                        <Path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" />
                    </Svg>
                    <Text style={{ color: theme.colors.MainButtonBackground }}>LogInfo</Text>
                </View>
            </AppBarTab>
            <AppBarTab LinkTo="/profile">
                <View style={{ alignItems: "center" }}>
                    <Svg viewBox="0 0 24 24" height={20} width={20} fill={theme.colors.MainButtonBackground}>
                        <Path d="M6,19H9V13h6v6h3V10L12,5.5L6,10v9ZM4,21V9l8-6l8,6V21H13V15H11v6H4Zm8-8.75Z" />
                    </Svg>
                    <Text style={{ color: theme.colors.MainButtonBackground }}>Profile</Text>
                </View>
            </AppBarTab>
        </View>
    );
};

export default AppBar;
