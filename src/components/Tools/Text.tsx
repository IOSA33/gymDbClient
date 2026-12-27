import { Text as NativeText, StyleSheet, type TextProps, type TextStyle } from "react-native";
import { type ReactElement } from "react";

import theme from "../../theme.ts";

const styles = StyleSheet.create({
    text: {
        color: theme.colors.textPrimaryDarkGray,
        fontSize: theme.fontSizes.body,
        fontFamily: theme.fonts.main,
        fontWeight: theme.fontWeights.normal,
    } as TextStyle,
    white: {
        color: theme.colors.appBarText,
    },
    blue: {
        color: theme.colors.MainButtonBackground,
    },
    darkGray: {
        color: theme.colors.textPrimaryDarkGray,
    },
    primary: {
        color: theme.colors.textPrimary,
    },
    fontSizeSubheading: {
        fontSize: theme.fontSizes.subheading,
    },
    fontWeightBold: {
        fontWeight: theme.fontWeights.bold,
    } as TextStyle,
});

interface IProps extends TextProps {
    color?: "textSecondary" | "primary" | "white" | "blue" | "darkGray" | "primary";
    fontSize?: "subheading";
    fontWeight?: "bold";
};

const Text = ({ color, fontSize, fontWeight, style, ...props }: IProps): ReactElement => {
    const textStyle = [
        styles.text,
        color === "white" && styles.white,
        color === "blue" && styles.blue,
        color === "darkGray" && styles.darkGray,
        color === "primary" && styles.primary,
        fontSize === "subheading" && styles.fontSizeSubheading,
        fontWeight === "bold" && styles.fontWeightBold,
        style,
    ];

    return <NativeText style={textStyle} {...props} />;
};

export default Text;
