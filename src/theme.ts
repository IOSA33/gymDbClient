import { Platform } from "react-native";

const theme = {
    colors: {
        textPrimary: "#242424",
        textPrimaryDarkGray: "#3B3B3B",
        textPrimaryGray: "#525252",
        AppBarBackground: "white",
        AppBarBackgroundPressed: "#a4b2ed",
        MainButtonBackground: "#5a78f2",
        MainButtonBackgroundPressed: "#8a9eed",
        WhiteBoxPressed: "#c3ccf8",
        appBarText: "#ffffff",
        appBarTextBlue: "5a78f2",
        AppBackground: "#F4F4FA",
        BoxBackground: "#fafaff",
        ButtonPressed: "#77e0a5",
        ButtonPressed2: "#6b9bed",
        inputBackground: "#F6FAF6",
        CancelButton: "#5551c5ff",
        CancelButtonPressed: "#7f7cc7ff",
        deleteButton: "#ea5555ff",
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
        borderRadiusMax: 40,
    },
};

export default theme;
