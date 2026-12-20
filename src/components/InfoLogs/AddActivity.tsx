import { type ReactElement, type SetStateAction, useEffect, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Link, useLocation, useNavigate } from "react-router-native";
import { View, TextInput, Pressable, StyleSheet } from "react-native";
import { useForm, Controller, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Text from "../Tools/Text";
import theme from "../../theme";
import useDatabase from "../../hooks/useDatabase";
import { type ChangeSetting, type FormInput, type FormOutput } from "../../interfaces";
import { IChangeValue } from "../../schema/validationSchemas";

const AddActivity = (): ReactElement => {
    const { control, handleSubmit, formState: { errors }, clearErrors, setValue, getValues } = useForm<FormInput, unknown, FormOutput>({
        defaultValues: { newValue: "" },
        resolver: zodResolver(IChangeValue),
    });
    const [autoActivity] = useState<number[]>([1, 5, 10]);
    const [date, setDate] = useState<Date>(new Date());
    const [mode, setMode] = useState("date");
    const [show, setShow] = useState<boolean>(false);
    const [customTime, setCustomTime] = useState<boolean>(false);

    useEffect(() => {
        if (Object.keys(errors).length === 0) return;

        const timer = setTimeout(() => {
            clearErrors();
        }, 4000);

        return (): void => {
            clearTimeout(timer);
        };
    }, [errors, clearErrors]);

    const navigate = useNavigate();
    const location = useLocation();

    const { addExercise, addExerciseByDay } = useDatabase();

    const stateFromAddActivity = location.state as ChangeSetting | null;
    if (stateFromAddActivity === null) {
        return <Text>Change settings from add activity page and some state to it :)</Text>;
    }

    const onSubmit: SubmitHandler<FormOutput> = async (data): Promise<void> => {
        if (stateFromAddActivity.execute) {
            if (!customTime) {
                await addExercise(stateFromAddActivity.execute, data.newValue);
                navigate("/");
                return;
            }
            await addExerciseByDay(stateFromAddActivity.execute, data.newValue, date);
            navigate("/");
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
            <View style={styles.infoContainer}>
                <View>
                    <Text fontWeight="bold" style={{ fontSize: 19 }}>
                        {stateFromAddActivity.change}
                    </Text>
                </View>
                <View>
                    <Text>
                        You have done:
                        {" "}
                        <Text fontWeight="bold">
                            {stateFromAddActivity.currentValue}
                        </Text>
                    </Text>
                </View>
            </View>
            <View style={styles.activityBox}>

                <Text fontSize="subheading" fontWeight="bold">Actions</Text>

                <View style={styles.buttons}>
                    {autoActivity.map(item => (
                        <Pressable
                            key={item}
                            style={styles.boxInfo}
                            onPress={() => {
                                const n: number = item + Number(getValues("newValue"));

                                setValue("newValue", n.toString(), {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                });
                            }}
                        >

                            <Text>
                                +
                                {item}
                            </Text>
                        </Pressable>
                    ))}
                    <Pressable
                        style={[styles.boxInfo, { backgroundColor: "purple" }]}
                        onPress={() => { setCustomTime(!customTime); }}
                    >
                        {!customTime && <Text color="white">date</Text>}
                        {customTime && <Text color="white">date</Text>}
                    </Pressable>
                </View>

                <Text fontSize="subheading" fontWeight="bold">How much you did today?</Text>

                {errors.newValue && <Text style={styles.error}>{errors.newValue.message}</Text>}
                <View style={styles.inputContainer}>
                    <Controller
                        control={control}
                        name="newValue"
                        rules={{ required: true }}
                        render={({ field: { onChange, onBlur, value } }) => (
                            <TextInput
                                style={styles.input}
                                placeholder="Activity"
                                placeholderTextColor="#373737"
                                onBlur={onBlur}
                                onChangeText={onChange}
                                value={value}
                                keyboardType="decimal-pad"
                            />
                        )}
                    />
                </View>

                <View style={{ flexDirection: "row", marginTop: 10, gap: 10 }}>
                    <Link to="/loginfo" style={styles.back} underlayColor={theme.colors.CancelButtonPressed}>
                        <Text color="white">Cancel</Text>
                    </Link>
                    <Pressable
                        style={styles.button}
                        onPress={() => {
                            void handleSubmit(onSubmit)();
                        }}
                    >
                        <Text color="white">Add activity</Text>
                    </Pressable>
                </View>

                {/* If user wants set custom time */}
                {customTime && (
                    <View>
                        <View>
                            <View style={{ flexDirection: "row", alignItems: "center", borderWidth: theme.borders.borderWidth, borderColor: theme.borders.borderColor, borderRadius: 8, padding: 10, marginTop: 10 }}>
                                <Pressable
                                    style={styles.dateButton}
                                    onPress={showDatepicker}
                                >
                                    <Text color="white">{date.toLocaleDateString()}</Text>
                                </Pressable>
                                <Pressable
                                    style={styles.dateButton}
                                    onPress={showTimepicker}
                                >
                                    <Text color="white">{date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</Text>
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
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    infoContainer: {
        marginBottom: 10,
        marginTop: 10,
        padding: 10,
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
        backgroundColor: theme.colors.BoxBackground,
    },
    dateButton: {
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
        backgroundColor: "#637add",
        padding: 10,
        marginRight: 5,
    },
    back: {
        flex: 2,
        fontWeight: "bold",
        alignSelf: "flex-start",
        justifyContent: "center",
        margin: 10,
        padding: 20,
        backgroundColor: theme.colors.MainButtonBackground,
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
    },
    error: {
        color: "red",
        marginTop: 2,
    },
    buttons: {
        flexDirection: "row",
    },
    activityBox: {
        flex: 1,
        justifyContent: "center",
        marginBottom: 50,
    },
    inputContainer: {
        flexDirection: "row",
        gap: 5,
        marginTop: 8,
    },
    input: {
        flex: 1,
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        padding: 15,
        fontSize: 15,
        backgroundColor: theme.colors.BoxBackground,
    },
    button: {
        flex: 8,
        justifyContent: "center",
        margin: 10,
        padding: 20,
        backgroundColor: theme.colors.MainButtonBackground,
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
    },
    boxInfo: {
        margin: 10,
        padding: 20,
        backgroundColor: theme.colors.BoxBackground,
        borderWidth: theme.borders.borderWidth,
        borderRadius: theme.borders.borderRadius,
        borderColor: theme.borders.borderColor,
    },
});

export default AddActivity;
