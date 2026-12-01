import { type GestureResponderEvent, Pressable, StyleSheet, type TextStyle } from "react-native";
import { Link } from "react-router-native";
import { type PropsWithChildren, type ReactElement } from "react";

import theme from "../../theme";
import Text from "../Tools/Text";

const styles = StyleSheet.create({
    tab: {
        padding: 10,
        paddingHorizontal: "15%",
        justifyContent: "center",
        borderRadius: theme.borders.borderRadius,
        marginVertical: 8,
    },
    text: {
        color: "blue",
        fontSize: theme.fontSizes.subheading,
        fontWeight: theme.fontWeights.bold,
    } as TextStyle,
});

type IProps = PropsWithChildren<{
    LinkTo: string;
    onPress?: (event: GestureResponderEvent) => void;
}>;

const AppBarTab = ({ children, LinkTo, onPress }: IProps): ReactElement => {
    if (LinkTo) {
        return (
            <Link to={LinkTo} onPress={onPress} style={styles.tab} underlayColor={theme.colors.AppBarBackgroundPressed}>
                <Text style={styles.text}>{children}</Text>
            </Link>
        );
    }

    return (
        <Pressable style={styles.tab} onPress={onPress}>
            <Text style={styles.text}>{children}</Text>
        </Pressable>
    );
};

export default AppBarTab;
