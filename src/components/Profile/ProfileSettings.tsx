import { type ReactElement, useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import Text from "../Tools/Text";
import { Link, useNavigate } from "react-router-native";
import theme from "../../theme";
import useDatabase from "../../hooks/useDatabase";
import { type IDefaultData } from "../../interfaces";
import Feather from "@expo/vector-icons/build/Feather";

const ProfileSettings = (): ReactElement => {
    const { getAllDataDefault, deleteDataAll } = useDatabase();
    const [info, setInfo] = useState<IDefaultData[]>([]);
    const [refresh] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const getData = async (): Promise<void> => {
            try {
                const data = await getAllDataDefault();
                setInfo(data);
            } catch (e) {
                console.error(e);
            }
        };

        void getData();
    }, [getAllDataDefault, refresh]);

    const onDelete = (): void => {
        Alert.alert(
            "Delete All Data!",
            "If you delete, All Data will disappear!",
            [
                {
                    text: "Cancel",
                    style: "cancel",
                },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        await deleteDataAll();
                        navigate("/profile");
                    },
                },
            ],
        );
    };

    return (
        <View style={{ flex: 1 }}>
            {/* Header */}
            <View style={styles.header}>
                <Link to="/profile" style={styles.back} underlayColor={theme.colors.CancelButtonPressed}>
                    <Text color="white">Back</Text>
                </Link>

                <View>
                    <Text style={{ padding: 10, fontSize: 25, fontWeight: "bold" }}>Settings</Text>
                </View>
            </View>

            <Text style={styles.betweenText}>Change basic informain (Click to edit)</Text>

            <View style={styles.containerBasicInfo}>
                <Link to="/onesetting" state={{ change: "Weight", currentValue: info[0]?.weight ?? 0, execute: "weight", from: "/settings" }} style={styles.boxInfo} underlayColor={theme.colors.WhiteBoxPressed}>
                    <View>
                        <Text> Weight </Text>
                        <Text>
                            {" "}
                            {info[0]?.weight ?? 0}
                            {" "}
                            kg
                            {" "}
                        </Text>
                    </View>
                </Link>
                <Link to="/onesetting" state={{ change: "Height", currentValue: info[0]?.height ?? 0, execute: "height", from: "/settings" }} style={styles.boxInfo} underlayColor={theme.colors.WhiteBoxPressed}>
                    <View>
                        <Text> Height </Text>
                        <Text>
                            {" "}
                            {info[0]?.height ?? 0}
                            {" "}
                            cm
                            {" "}
                        </Text>
                    </View>
                </Link>
            </View>

            <Text style={styles.betweenText}>Application Theme</Text>

            <View>

                <Pressable style={styles.boxInfo}>
                    <Text> Theme </Text>
                    <Text> &quot; In Future &quot; </Text>
                </Pressable>

            </View>

            <Text style={styles.betweenText}>Application Data</Text>

            <View>

                <Pressable 
                    style={[styles.boxInfo, { backgroundColor: theme.colors.deleteButton }]}
                    onPress={onDelete}
                >
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Feather name="trash-2" size={20} color="white" /> 
                        <Text color="white"> Delete all data!</Text> 
                    </View>
                </Pressable>

            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
        padding: 5,
    },
    back: {
        position: "absolute",
        left: 5,
        padding: 15,
        width: 80,
        alignItems: "center",
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.CancelButton,
    },
    containerBasicInfo: {
        flexDirection: "row",
        alignItems: "center",
    },
    boxInfo: {
        alignSelf: "flex-start",
        margin: 10,
        padding: 20,
        backgroundColor: theme.colors.BoxBackground,
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
    },
    betweenText: {
        marginTop: 10,
        marginBottom: 10,
    },
});

export default ProfileSettings;
