import { useEffect, useState, type ReactElement } from "react";
import { FlatList, Pressable, StyleSheet, TextInput, View } from "react-native";
import { Feather, MaterialIcons } from "@expo/vector-icons";
import { type IInfoLogs } from "../../interfaces";
import { Link } from "react-router-native";

import Text from "../Tools/Text";
import theme from "../../theme";
import useDatabase from "../../hooks/useDatabase";

const InfoMainPage = (): ReactElement => {
    const { getALLExercisesByNameGoalDone, setDefaultData, updateOrder } = useDatabase();
    const [info, setInfo] = useState<IInfoLogs[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [refresh, setRefresh] = useState<boolean>(false);
    const [changeOrderBool, setChangeOrderBool] = useState<boolean>(false);
    const [search, setSearch] = useState<string>("");
    const [pressedSearch, setPressedSearch] = useState<boolean>(false);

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

    const query = search.trim().toLowerCase();
    const matches = info.filter(item =>
        item.name.toLowerCase().includes(query));
    const filteredInfo = matches.length > 0 ? matches : info;

    const changeOrder = async (id: number, where: string): Promise<void> => {
        const objectIdInList: IInfoLogs | undefined = info.find(i => i.id === id);

        if (!objectIdInList?.id) return;

        if (where === "up") {
            if (objectIdInList.order_id === 1) return;
            const prevObject: IInfoLogs | undefined = info.find(i => objectIdInList.order_id - 1 === i.order_id);
            if (!prevObject?.id) return;

            // TODO for later: is there is gap needs ne to fix it
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            objectIdInList.order_id - 1;
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            prevObject.order_id + 1;

            await updateOrder(objectIdInList.id, prevObject.id, objectIdInList.order_id, prevObject.order_id);
            setRefresh(!refresh);
        }
        if (where === "down") {
            if (objectIdInList.order_id > info.length) return;

            const prevObject: IInfoLogs | undefined = info.find(i => objectIdInList.order_id + 1 === i.order_id);
            if (!prevObject?.id) return;

            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            objectIdInList.order_id + 1;
            // eslint-disable-next-line @typescript-eslint/no-unused-expressions
            prevObject.order_id - 1;

            await updateOrder(objectIdInList.id, prevObject.id, objectIdInList.order_id, prevObject.order_id);
            setRefresh(!refresh);
        }
    };

    return (
        <View style={styles.container}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={{ paddingVertical: 16, fontSize: 20, fontWeight: "bold" }}>Your Logs</Text>

                <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", marginLeft: 12 }}>
                    {pressedSearch && (
                        <TextInput
                            style={styles.input}
                            onChangeText={setSearch}
                            value={search}
                            placeholder="Find something"
                            placeholderTextColor={theme.colors.textPrimaryDarkGray}
                            keyboardType="default"
                        />
                    )}

                    {!pressedSearch && (
                        <Pressable
                            onPress={() => {
                                setPressedSearch(!pressedSearch);
                                setSearch("");
                                setChangeOrderBool(false);
                            }}
                            style={({ pressed }) => [styles.buttonBox, { backgroundColor: theme.colors.BoxBackground, borderRadius: theme.borders.borderRadiusMax }, pressed && { backgroundColor: theme.colors.WhiteBoxPressed }]}
                        >
                            <Feather name="search" size={18} color={theme.colors.textPrimaryGray} />
                        </Pressable>
                    )}

                    {pressedSearch && (
                        <Pressable
                            onPress={() => {
                                setPressedSearch(!pressedSearch);
                                setSearch("");
                                setChangeOrderBool(false);
                            }}
                            style={({ pressed }) => [styles.buttonBox, { backgroundColor: theme.colors.CancelButton, borderRadius: theme.borders.borderRadiusMax }, pressed && { backgroundColor: theme.colors.WhiteBoxPressed }]}
                        >
                            <MaterialIcons name="close" size={19} color="white" />
                        </Pressable>
                    )}

                    {!pressedSearch && !changeOrderBool && (
                        <Pressable onPress={() => { setChangeOrderBool(!changeOrderBool); }} style={({ pressed }) => [styles.buttonBox, { backgroundColor: theme.colors.BoxBackground, borderRadius: theme.borders.borderRadiusMax }, pressed && { backgroundColor: theme.colors.WhiteBoxPressed }]}>
                            <MaterialIcons name="swap-vert" size={18} color={theme.colors.textPrimaryGray} />
                        </Pressable>
                    )}

                    {!pressedSearch && changeOrderBool && (
                        <Pressable onPress={() => { setChangeOrderBool(!changeOrderBool); }} style={({ pressed }) => [styles.buttonBox, { backgroundColor: theme.colors.CancelButton, borderRadius: theme.borders.borderRadiusMax }, pressed && { backgroundColor: theme.colors.WhiteBoxPressed }]}>
                            <Text color="white">Done</Text>
                        </Pressable>
                    )}

                    {!pressedSearch && (
                        <Link to="/addnewactivity" style={[styles.buttonBox, { backgroundColor: theme.colors.MainButtonBackground, borderRadius: theme.borders.borderRadius }]} underlayColor="#d37799">
                            <MaterialIcons name="add" size={18} color="white" />
                        </Link>
                    )}
                </View>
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

            <FlatList
                data={filteredInfo}
                keyExtractor={item => String(item.id)}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <Link
                        to="/onepageinfo"
                        state={{ id: item.id }}
                        style={[styles.box, {
                            borderColor: item.done >= item.goal ? "#5763bbff" : theme.borders.borderColor,
                        }]}
                        underlayColor={theme.colors.WhiteBoxPressed}
                    >
                        <View style={{ flexDirection: "row" }}>
                            <View style={{ width: "75%" }}>
                                <Text fontSize="subheading" fontWeight="bold" numberOfLines={1} style={{ color: item.done >= item.goal ? "#5562c1ff" : "", marginVertical: 5 }}>
                                    {item.order_id}
                                    .
                                    {" "}
                                    {item.name}
                                </Text>
                                <Text style={{ margin: 4, marginHorizontal: 8 }}>
                                    Daily goal:
                                    {" "}
                                    {item.goal}
                                </Text>
                                <Text style={{ margin: 4, marginHorizontal: 8 }}>
                                    You have done:
                                    {" "}
                                    {item.done}
                                </Text>
                            </View>
                            {changeOrderBool && (
                                <View style={{ marginLeft: "auto", justifyContent: "space-between" }}>
                                    <Pressable
                                        onPress={async () => {
                                            if (item.id === undefined) return;
                                            await changeOrder(item.id, "up");
                                        }}
                                        style={({ pressed }) => [styles.buttonsUpDown, pressed && { backgroundColor: theme.colors.WhiteBoxPressed }]}
                                    >
                                        <Feather name="arrow-up" size={24} color="white" />
                                    </Pressable>
                                    <Pressable
                                        onPress={async () => {
                                            if (item.id === undefined) return;
                                            await changeOrder(item.id, "down");
                                        }}
                                        style={({ pressed }) => [styles.buttonsUpDown, pressed && { backgroundColor: theme.colors.WhiteBoxPressed }]}
                                    >
                                        <Feather name="arrow-down" size={24} color="white" />
                                    </Pressable>
                                </View>
                            )}

                            {!changeOrderBool && item.done >= item.goal ? <Text style={{ marginLeft: "auto", color: "#2563EB" }} fontWeight="bold">Great Job!</Text> : null}
                        </View>
                    </Link>
                )}
            />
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
        backgroundColor: theme.colors.WhiteBoxPressed,
    },
    input: {
        padding: 10,
        flex: 1,
        minWidth: 0,
        borderWidth: 0.5,
        borderRadius: theme.borders.borderRadiusMax,
        backgroundColor: theme.colors.BoxBackground,
    },
});

export default InfoMainPage;
