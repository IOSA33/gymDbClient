import { type ReactElement, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Link } from "react-router-native";

import { type IUserExerciseNameActivity, type IDefaultData } from "../../interfaces";
import Text from "../Tools/Text";
import theme from "../../theme";
import useDatabase from "../../hooks/useDatabase";
import ActivityMap from "../Tools/ActivityMap";
import Grapth from "../Tools/Graph";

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
            <View style={styles.buttonBoxNotMargin}>
                <Text color="blue">
                    Welcome back
                </Text>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 56 + 16 * 2 }} showsVerticalScrollIndicator={false}>
                <View>
                    <View style={styles.header}>
                        <Text style={styles.title}>Profile</Text>
                        <Link to="/settings" style={styles.settingsButton} underlayColor={theme.colors.AppBarBackgroundPressed}><Text style={{ color: "blue" }}>Settings</Text></Link>
                    </View>

                    <Text fontWeight="bold" fontSize="subheading" style={{ margin: 10 }}>Basic Information</Text>

                    <View style={styles.basicInformationContainer}>
                        <Text style={{ margin: 2, fontSize: 15 }}>
                            Height:
                            {" "}
                            {info[0]?.height ?? 0}
                            {" "}
                            cm
                        </Text>

                        <View style={{ flexDirection: "row", margin: 2 }}>
                            <Text style={{ fontSize: 15 }}>
                                Weight:
                                {" "}
                                {info[0]?.weight ?? 0}
                                {" "}
                                kg
                            </Text>

                            <Pressable style={{ marginLeft: "auto" }} onPress={() => { setShowWeightGraph(!showWeightGraph); }}>
                                {!showWeightGraph && <Text fontWeight="bold">Show Graph</Text>}
                                {showWeightGraph && <Text fontWeight="bold">Close</Text> }
                            </Pressable>
                        </View>
                        {showWeightGraph
                            && <Grapth data={dataForGraph[0]?.activity.map((j) => { return { x: new Date(j.day).getTime(), y: j.doneByDay }; }) ?? []} />}

                        <Text style={{ margin: 2, fontSize: 15 }}>
                            BMI:
                            {" "}
                            {calculateBmi}
                        </Text>
                    </View>

                    <Text fontWeight="bold" fontSize="subheading" style={{ margin: 10, marginTop: 15 }}>Look Activity</Text>

                    <View style={{ borderWidth: theme.borders.borderWidth, borderColor: theme.borders.borderColor, padding: 5, borderRadius: theme.borders.borderRadius, backgroundColor: theme.colors.BoxBackground }}>
                        <ActivityMap />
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
        fontSize: 25,
        fontWeight: "bold",
    },
    buttonBoxNotMargin: {
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: "",
    },
    seperateViews: {
        flex: 1,
    },
    addActivityButton: {
        flex: 1,
        borderRadius: 40,
        borderWidth: theme.borders.borderWidth,
        position: "absolute",
        bottom: 10,
        left: 0,
        right: 0,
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
        borderRadius: theme.borders.borderRadius,
        alignItems: "center",
        justifyContent: "center",
        padding: 11,
        marginLeft: "auto",
    },
    basicInformationContainer: {
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        padding: 5,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
    },
    header: {
        alignItems: "center",
        flexDirection: "row",
        marginTop: 10,
    },
});

export default Profile;
