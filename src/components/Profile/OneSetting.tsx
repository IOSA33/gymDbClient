import { SetStateAction, useEffect, useState, type ReactElement } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Link, useLocation, useNavigate } from "react-router-native";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import type * as z from "zod";
import DateTimePicker from "@react-native-community/datetimepicker";

import Text from "../Tools/Text";
import useDatabase from "../../hooks/useDatabase";
import theme from "../../theme";
import { IChangeValue, IChangeValueString } from "../../schema/validationSchemas";

interface ChangeSetting {
    change: string;
    currentValue: string;
    execute: string;
    id?: number;
    from: string;
}

type FormInput = z.input<typeof IChangeValueString>;
type FormOutput = z.output<typeof IChangeValueString>;

const OneSetting = (): ReactElement => {
    const { control, handleSubmit, formState: { errors }, setError, clearErrors } = useForm<FormInput, unknown, FormOutput>({
        defaultValues: {
            newValue: "",
        },
        resolver: zodResolver(IChangeValueString),
    });
    const navigate = useNavigate();
    const location = useLocation();

    const [customTime, setCustomTime] = useState<boolean>(false);
    const [date, setDate] = useState<Date>(new Date());
    const [show, setShow] = useState<boolean>(false);
    const [mode, setMode] = useState("date");

    const { addDataHeight, addDataWeight, changeExerciseName, addDataWeightByDay } = useDatabase();

    useEffect(() => {
        if (Object.keys(errors).length === 0) return;

        const timer = setTimeout(() => {
            clearErrors();
        }, 4000);

        return (): void => {
            clearTimeout(timer);
        };
    }, [errors, clearErrors]);

    const stateFromSettings = location.state as ChangeSetting | null;
    if (stateFromSettings === null) {
        return <Text>Change settings from setting page :)</Text>;
    }

    const onSubmit: SubmitHandler<FormOutput> = async (data): Promise<void> => {
        if (stateFromSettings.execute === "weight") {
            const result = IChangeValue.safeParse(data);
            if (!result.success) {
                setError("newValue", { message: result.error.issues[0]?.message ?? "Invalid value.", });
                return;
            }

            if (customTime) {
                await addDataWeightByDay(result.data.newValue, date);
                navigate("/profile");
                return;
            }

            await addDataWeight(result.data.newValue);
            navigate("/profile");

        } else if (stateFromSettings.execute === "height") {
            const result = IChangeValue.safeParse(data);
            if (!result.success) {
                setError("newValue", { message: result.error.issues[0]?.message ?? "Invalid value.", });
                return;
            }
            await addDataHeight(result.data.newValue);
            navigate("/profile");

        } else if (stateFromSettings.id) {
            const id_number = Number(stateFromSettings.id);
            if (Number.isNaN(id_number)) {
                setError("newValue", { message: "Invalid id value." });
                return;
            }
            try {
                await changeExerciseName(id_number, data.newValue);
                navigate("/profile");
            } catch (e) {
                const message = e instanceof Error ? e.message : String(e);
                
                if (message.includes("UNIQUE constraint failed")) {
                    setError("newValue", { message: "Name already exists." });
                } else {
                    console.error(e);
                    setError("newValue", { message: "Something went wrong." });
                }
            }
        } else {
            navigate("/profile");
        }
    };

    const showMode = (currentMode: SetStateAction<string>): void => {
        setShow(true);
        setMode(currentMode);
    };

    const showDatepicker = (): void => {
        showMode("date");
    };

    const showTimepicker = (): void => {
        showMode("time");
    };

    return (
        <View style={styles.container}>
            <View style={styles.buttons}>
                <Link to={stateFromSettings.from} state={{id: stateFromSettings?.id}} style={[styles.button, { backgroundColor: theme.colors.CancelButton }]} underlayColor="#db5888">
                    <Text color="white">Cancel</Text>
                </Link>
            </View>

            <View style={styles.form}>
                <View>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <View>
                            <Text>
                                You are Changing:
                                {" "}
                                <Text fontWeight="bold">{stateFromSettings.change}</Text>
                            </Text>
                            <Text style={{marginTop: 2}}>
                                Current Value:
                                {" "}
                                <Text fontWeight="bold">{stateFromSettings.currentValue}</Text>
                            </Text>
                        </View>

                        {stateFromSettings.execute === "weight" && <Pressable
                            style={[styles.boxInfo, { backgroundColor: "purple", marginLeft: "auto" }]}
                            onPress={() => { setCustomTime(!customTime); }}
                        >
                            {!customTime && <View style={{ paddingHorizontal: 5 }}><Ionicons name="calendar-number-outline" size={18} color="white" /></View>}
                            {customTime && <View style={{ paddingHorizontal: 5 }}><Ionicons name="calendar-number-outline" size={18} color="white" /></View>}
                        </Pressable>}
                    </View>

                    {/* If user wants set custom time */}
                    {customTime && stateFromSettings.execute === "weight" && (
                        <View>
                            <View>
                                <View style={{ flexDirection: "row", alignItems: "center" }}>
                                    <Pressable
                                        style={[styles.boxInfo, { marginHorizontal: 5 }]}
                                        onPress={showDatepicker}
                                    >
                                        <Text>{date.toLocaleDateString()}</Text>
                                    </Pressable>
                                    <Pressable
                                        style={[styles.boxInfo, { marginHorizontal: 5 }]}
                                        onPress={showTimepicker}
                                    >
                                        <Text>{date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</Text>
                                    </Pressable>
                                </View>
                            </View>
                            {show && (
                                <DateTimePicker
                                    testID="dateTimePicker"
                                    value={date}
                                    mode={mode}
                                    is24Hour={true}
                                    onValueChange={(_event, selectedDate) => {
                                        setDate(selectedDate);
                                        setShow(false);
                                    }}
                                    onDismiss={() => { setShow(false); }}
                                />
                            )}
                        </View>
                    )}
                </View>

                {errors.newValue && <Text style={[styles.error, { marginVertical: 4}]}>{errors.newValue.message}</Text>}
                <Controller
                    control={control}
                    name="newValue"
                    rules={{ required: true }}
                    render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                            style={styles.input}
                            placeholder="Set new value"
                            placeholderTextColor="#373737"
                            onBlur={onBlur}
                            autoCapitalize="none"
                            autoCorrect={false}
                            onChangeText={onChange}
                            value={value}
                            keyboardType={stateFromSettings.id !== undefined ? "default" : "decimal-pad"}
                        />
                    )}
                />
                <Pressable onPress={() => { void handleSubmit(onSubmit)(); }} style={[styles.button, { backgroundColor: theme.colors.MainButtonBackground }]}>
                    <Text color="white">Save</Text>
                </Pressable>
            </View>

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    input: {
        borderColor: "gray",
        borderWidth: 1,
        borderRadius: theme.borders.borderRadius,
        padding: 15,
        marginTop: 8,
        backgroundColor: theme.colors.BoxBackground,
    },
    error: {
        color: "red",
    },
    buttons: {
        flexDirection: "row",
    },
    form: {
        flex: 1,
        justifyContent: "center",
    },
    button: {
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
        padding: 15,
        alignItems: "center",
        marginTop: 8,
    },
    boxInfo: {
        padding: 18,
        backgroundColor: theme.colors.BoxBackground,
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
    },
});

export default OneSetting;
