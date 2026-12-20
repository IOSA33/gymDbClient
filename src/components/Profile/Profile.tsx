import { type ReactElement, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Link } from "react-router-native";

import { type IUserExerciseNameActivity, type IDefaultData } from "../../interfaces";
import Text from "../Tools/Text";
import theme from "../../theme";
import useDatabase from "../../hooks/useDatabase";
import Grapth from "../Tools/Graph";
import ActivityMapNew from "../Tools/ActivityMapNew";
import Ionicons from "@expo/vector-icons/build/Ionicons";

const Profile = (): ReactElement => {
    const { getAllDataDefault, getActivityWeight } = useDatabase();
    const [dataForGraph, setDataForGraph] = useState<IUserExerciseNameActivity[]>([]);
    const [info, setInfo] = useState<IDefaultData[]>([]);
    const [refresh] = useState<boolean>(false);
    const [showWeightGraph, setShowWeightGraph] = useState<boolean>(false);

    useEffect(() => {
        const getData = async (): Promise<void> => {
            try {
                const data = await getAllDataDefault();
                setInfo(data);
                const data1 = await getActivityWeight();
                setDataForGraph(data1);
            } catch (e) {
                console.error(e);
            }
        };

        void getData();
    }, [getAllDataDefault, refresh, getActivityWeight]);

    const calculateBmi = useMemo((): number => {
        const { height, weight } = info[0] ?? {};
        if (!height || !weight) return 0;
        const num: number = weight / ((height / 100) * (height / 100));
        const roundedNum = Number(num.toFixed(2));
        return roundedNum;
    }, [info]);

    return (
        <View style={styles.seperateViews}>
            <ScrollView contentContainerStyle={{ paddingBottom: 200 }} showsVerticalScrollIndicator={false}>
                <View>
                    <View style={styles.header}>
                        <Text style={styles.title}>Welcome there </Text>
                        <Link to="/settings" style={styles.settingsButton} underlayColor={theme.colors.WhiteBoxPressed}>
                            <Ionicons name="settings-outline" size={22} color={theme.colors.MainButtonBackground} />
                        </Link>
                    </View>

                    <Text fontWeight="bold" fontSize="subheading" style={{ margin: 8, marginBottom: 18, marginTop: 20 }}>Basic Information</Text>

                    <View style={styles.basicInformationContainer}>
                        <Text style={{ marginVertical: 8, margin: 6, fontSize: 15 }}>
                            Height:
                            {" "}
                            {info[0]?.height ?? 0}
                            {" "}
                            cm
                        </Text>

                        <Pressable style={{ flexDirection: "row", marginVertical: 8, margin: 6, }} onPress={() => { setShowWeightGraph(!showWeightGraph); }}>
                            <Text style={{ fontSize: 15 }}>
                                Weight:
                                {" "}
                                {info[0]?.weight ?? 0}
                                {" "}
                                kg
                            </Text>

                            <View style={{ marginLeft: "auto", marginRight: 5 }}>
                                {!showWeightGraph && <Text fontWeight="bold">Show Graph</Text>}
                                {showWeightGraph && <Text fontWeight="bold">Close</Text> }
                            </View>
                        </Pressable>

                        {showWeightGraph
                            && <Grapth data={dataForGraph[0]?.activity.map((j) => { return { x: new Date(j.day).getTime(), y: j.doneByDay }; }) ?? []} />}

                        <Text style={{ marginVertical: 8, margin: 6, fontSize: 15 }}>
                            BMI:
                            {" "}
                            {calculateBmi}
                        </Text>
                    </View>

                    <Text fontWeight="bold" fontSize="subheading" style={{ margin: 8, marginBottom: 18, marginTop: 25 }}>Look Activity</Text>
                    
                    <View>
                        <ActivityMapNew />
                    </View>
                </View>
            </ScrollView>

            <Link to="/loginfo" underlayColor={theme.colors.MainButtonBackgroundPressed} style={styles.addActivityButton}>
                <Text color="white" fontSize="subheading" fontWeight="bold">Add activity</Text>
            </Link>
        </View>
    );
};

const styles = StyleSheet.create({
    title: {
        fontSize: 26,
        fontWeight: "bold",
    },
    buttonBoxNotMargin: {
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: "",
    },
    seperateViews: {
        flex: 1,
        padding: 5,
    },
    addActivityButton: {
        flex: 1,
        borderRadius: theme.borders.borderRadiusMax,
        borderWidth: theme.borders.borderWidth,
        position: "absolute",
        bottom: 10,
        left: 5,
        right: 5,
        padding: 28,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: theme.colors.MainButtonBackground,
        borderColor: theme.borders.borderColor,
        // iOS
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        // Android
        elevation: 5,
    },
    settingsButton: {
        borderWidth: theme.borders.borderWidth,
        backgroundColor: theme.colors.AppBarBackground,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadiusMax,
        alignItems: "center",
        justifyContent: "center",
        padding: 11,
        paddingHorizontal: 15,
        marginLeft: "auto",
    },
    basicInformationContainer: {
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        padding: 5,
        paddingLeft: 10,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
    },
    header: {
        alignItems: "center",
        flexDirection: "row",
        marginBottom: 10,
        marginTop: 2,
    },
});

export default Profile;
