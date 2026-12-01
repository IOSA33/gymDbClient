import { Platform } from "react-native";

const theme = {
    colors: {
        textPrimary: "#24292e",
        textSecondary: "#586069",
        primary: "#0366d6",
        AppBarBackground: "white",
        AppBarBackgroundPressed: "#2274b7",
        MainButtonBackground: "#5a78f2",
        MainButtonBackgroundPressed: "#4679c6",
        WhiteBoxPressed: "#c3ccf8",
        appBarText: "#ffffff",
        appBarTextBlue: "blue",
        AppBackground: "#F4F4FA",
        BoxBackground: "#fafaff",
        ButtonPressed: "#77e0a5",
        ButtonPressed2: "#6b9bed",
        inputBackground: "#F6FAF6",
        CancelButton: "#ed3277",
        CancelButtonPressed: "#db5888",
    },
    fontSizes: {
        body: 14,
        subheading: 16,
    },
    fonts: {
        main: Platform.select({
            android: "Roboto",
            ios: "Roboto",
            default: "Arial",
        }),
    },
    fontWeights: {
        light: "100",
        normal: "400",
        bold: "700",
    },
    borders: {
        borderRadius: 8,
        borderWidth: 0.7,
        borderColor: "grey",
    },
};

export default theme;
