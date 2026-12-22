import { useEffect, useState, type ReactElement } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Text from "../Tools/Text";
import useDatabase from "../../hooks/useDatabase";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import { type IInfoLogs } from "../../interfaces";
import { Link } from "react-router-native";
import theme from "../../theme";

const InfoMainPage = (): ReactElement => {
    const { getALLExercisesByNameGoalDone, setDefaultData, updateOrder } = useDatabase();
    const [info, setInfo] = useState<IInfoLogs[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refresh, setRefresh] = useState<boolean>(false);
    const [changeOrderBool, setChangeOrderBool] = useState<boolean>(false);

    useEffect(() => {
        const getData = async (): Promise<void> => {
            try {
                const data2 = await getALLExercisesByNameGoalDone();
                setInfo(data2);
            } catch (error) {
                console.error("Failed to load activities", error);
            } finally {
                setLoading(false);
            }
        };

        void getData();
    }, [getALLExercisesByNameGoalDone, refresh]);


    const changeOrder = async (id: number, where: string) => {
        let objectIdInList: IInfoLogs | undefined = info.find(i => i.id === id);

        if (!objectIdInList || !objectIdInList.id) return;
        
        if (where === "up") {
            if(objectIdInList.order_id === 1) return;
            let prevObject: IInfoLogs | undefined = info.find(i => objectIdInList.order_id - 1 === i.order_id )
            if (!prevObject || !prevObject.id) return;
            
            objectIdInList.order_id - 1;
            prevObject.order_id + 1;

            await updateOrder(objectIdInList.id, prevObject.id, objectIdInList.order_id, prevObject.order_id);
            setRefresh(!refresh);
        }
        if (where === "down") {
            if(objectIdInList.order_id > info.length) return;

            let prevObject: IInfoLogs | undefined = info.find(i => objectIdInList.order_id + 1 === i.order_id )
            if (!prevObject || !prevObject.id) return;
            
            objectIdInList.order_id + 1;
            prevObject.order_id - 1;

            await updateOrder(objectIdInList.id, prevObject.id, objectIdInList.order_id, prevObject.order_id);
            setRefresh(!refresh);
        }
    };

    return (
        <View style={styles.container}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={{ paddingVertical: 16, fontSize: 20, fontWeight: "bold" }}>Your Logs</Text>

                <Pressable style={[styles.buttonBox, { marginLeft: "auto", backgroundColor: theme.colors.BoxBackground, borderRadius: theme.borders.borderRadiusMax }]}>
                    <Feather name="search" size={16} color="black" />
                </Pressable>

                <Pressable  onPress={() => { setChangeOrderBool(!changeOrderBool) }} style={[styles.buttonBox, { backgroundColor: theme.colors.BoxBackground, borderRadius: theme.borders.borderRadiusMax }]}>
                    {!changeOrderBool && <MaterialIcons name="swap-vert" size={18} color="black" />}
                    {changeOrderBool && <Text>Done</Text>}
                </Pressable>

                <Link to="/addnewactivity" style={[styles.buttonBox, { backgroundColor: theme.colors.BoxBackground, borderRadius: theme.borders.borderRadiusMax }]} underlayColor="#d37799">
                    <MaterialIcons name="add" size={18} color={theme.colors.MainButtonBackground} />
                </Link>
            </View>

            {!loading && info.length === 0 && (
            <Pressable
                style={{ backgroundColor: theme.colors.MainButtonBackground, padding: 22, borderRadius: theme.borders.borderRadiusMax, marginVertical: 20, alignItems: "center" }}
                onPress={async () => {
                    setLoading(true);
                    try {
                        await setDefaultData();
                        setRefresh(!refresh);
                    } catch (error) {
                        console.error("Failed to set default data", error);
                        setLoading(false);
                    }
                }}
            >
                <Text color="white" fontSize="subheading" fontWeight="bold">Set a default data?</Text>
            </Pressable>
            )}

            <ScrollView showsVerticalScrollIndicator={false}>
                {info.map((i) => {
                    return (
                        <Link
                            to="/onepageinfo"
                            state={{ id: i.id }}
                            style={[styles.box, {
                                borderColor: i.done >= i.goal ? "#5763bbff" : theme.borders.borderColor,
                            }]}
                            key={i.id}
                            underlayColor={theme.colors.WhiteBoxPressed}
                        >
                            <View style={{ flexDirection: "row" }}>
                                <View>
                                    <Text fontSize="subheading" fontWeight="bold" style={{ color: i.done >= i.goal ? "#5562c1ff" : "", marginVertical: 5 }}>{i.name}</Text>
                                    <Text style={{ margin: 4 }}>
                                        Daily goal is:
                                        {" "}
                                        {i.goal}
                                    </Text>
                                    <Text style={{ margin: 4 }}>
                                        You have done:
                                        {" "}
                                        {i.done}
                                    </Text>
                                </View>
                                {changeOrderBool === true && <View style={{ marginLeft: "auto" }}>
                                    <Pressable onPress={async () => await changeOrder(i.id as number, "up")} style={({ pressed }) => [styles.buttonsUpDown, pressed && { backgroundColor: theme.colors.WhiteBoxPressed }, {  marginBottom: 9 }]}>
                                        <Feather name="arrow-up" size={24} color="white" />
                                    </Pressable>
                                    <Pressable onPress={async () => await changeOrder(i.id as number, "down")} style={({ pressed }) => [styles.buttonsUpDown, pressed && { backgroundColor: theme.colors.WhiteBoxPressed }]}>
                                        <Feather name="arrow-down" size={24} color="white" />
                                    </Pressable>
                                </View>}


                                {changeOrderBool === false && i.done >= i.goal ? <Text style={{ marginLeft: "auto", color: "#2563EB" }} fontWeight="bold">Great Job!</Text> : ""}
                            </View>
                        </Link>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: "column",
    },
    box: {
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
        borderWidth: theme.borders.borderWidth,
        padding: 9,
        marginTop: 11,
        marginHorizontal: 5,
    },
    buttonBox: {
        padding: 10,
        paddingHorizontal: 20,
        borderColor: theme.borders.borderColor,
        borderWidth: theme.borders.borderWidth,
        alignItems: "center",
        justifyContent: "center",
        margin: 3,
    },
    buttonsUpDown: {
        padding: 6,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadiusMax,
        backgroundColor: theme.colors.WhiteBoxPressed
    }
});

export default InfoMainPage;
