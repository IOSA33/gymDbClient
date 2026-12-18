import { type ReactElement, useEffect, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Link, useNavigate } from "react-router-native";
import { useForm, Controller, type SubmitHandler } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";
import { INewActivity } from "../../schema/validationSchemas";
import Text from "../Tools/Text";
import theme from "../../theme";
import { type FormInputNewActivity, type FormOutputNewActivity } from "../../interfaces";
import useDatabase from "../../hooks/useDatabase";

const AddNewActivity = (): ReactElement => {
    const { control, handleSubmit, formState: { errors }, clearErrors } = useForm<FormInputNewActivity, unknown, FormOutputNewActivity>({
        defaultValues: {
            name: "",
            goal: "",
        },
        resolver: zodResolver(INewActivity),
    });
    const [buttonPressed, setButtonPressed] = useState(false);
    const navigate = useNavigate();
    const { addExerciseAndGoal } = useDatabase();

    useEffect(() => {
        if (Object.keys(errors).length === 0) return;

        const timer = setTimeout(() => {
            clearErrors();
        }, 4000);

        return (): void => {
            clearTimeout(timer);
        };
    }, [errors, clearErrors]);

    const onSubmit: SubmitHandler<FormOutputNewActivity> = async (data) => {
        await addExerciseAndGoal(data.name, data.goal);
        navigate("/infomainpage");
    };

    return (
        <View style={styles.container}>
            <View style={styles.buttons}>
                <Link to="/infomainpage" style={styles.back} underlayColor={theme.colors.CancelButtonPressed}>
                    <Text color="white">Cancel</Text>
                </Link>
            </View>

            <View style={styles.activityBox}>
                <Text fontWeight="bold" fontSize="subheading" style={styles.subheadingText}>What Activity do you want to add?</Text>

                {errors.name && <Text style={[styles.error, { marginVertical: 4 }]}>{errors.name.message}</Text>}
                <Controller
                    control={control}
                    name="name"
                    rules={{ required: true }}
                    render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                            style={styles.input}
                            placeholder="What name it should be?"
                            placeholderTextColor="#373737"
                            onBlur={onBlur}
                            autoCapitalize="none"
                            autoCorrect={false}
                            onChangeText={onChange}
                            value={value}
                        />
                    )}
                />

                {errors.goal && <Text style={[styles.error, { marginVertical: 4 }]}>{errors.goal.message}</Text>}
                <Controller
                    control={control}
                    name="goal"
                    rules={{ required: true }}
                    render={({ field: { onChange, onBlur, value } }) => (
                        <TextInput
                            style={styles.input}
                            placeholder="Set a goal for a Day"
                            placeholderTextColor="#373737"
                            onBlur={onBlur}
                            onChangeText={onChange}
                            value={value}
                            keyboardType="decimal-pad"
                        />
                    )}
                />

                <Pressable
                    style={[styles.button, buttonPressed && styles.pressedButton, !buttonPressed && styles.unPressedButton]}
                    onPress={() => { void handleSubmit(onSubmit)(); }}
                    onPressIn={() => { setButtonPressed(true); }}
                    onPressOut={() => { setButtonPressed(false); }}
                >

                    <Text color="white" fontWeight="bold">Add new</Text>
                </Pressable>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
    },
    subheadingText: {
        marginBottom: 8,
    },
    error: {
        color: "red",
    },
    input: {
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        padding: 15,
        marginTop: 8,
        backgroundColor: theme.colors.BoxBackground,
    },
    back: {
        marginTop: 10,
        padding: 15,
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.CancelButton,
    },
    buttons: {
        flexDirection: "row",
    },
    pressedButton: {
        backgroundColor: "#920f64",
    },
    unPressedButton: {
        backgroundColor: "#b7097a",
    },
    activityBox: {
        flex: 1,
        justifyContent: "center",
    },
    button: {
        padding: 15,
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        alignItems: "center",
        marginTop: 8,
        marginBottom: 5,
    },
});

export default AddNewActivity;
