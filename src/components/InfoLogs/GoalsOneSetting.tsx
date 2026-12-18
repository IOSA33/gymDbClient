import { type ReactElement, useEffect } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Link, useLocation, useNavigate } from "react-router-native";
import { Controller, type SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Text from "../Tools/Text";
import theme from "../../theme";
import useDatabase from "../../hooks/useDatabase";
import { IChangeValue } from "../../schema/validationSchemas";
import { type ChangeSetting, type FormInput, type FormOutput } from "../../interfaces";

const GoalsOneSetting = (): ReactElement => {
    const { control, handleSubmit, clearErrors, formState: { errors } } = useForm<FormInput, unknown, FormOutput>({
        defaultValues: { newValue: "" },
        resolver: zodResolver(IChangeValue),
    });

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

    const { changeGoals } = useDatabase();

    const stateFromAddActivity = location.state as ChangeSetting | null;
    if (stateFromAddActivity === null) {
        return <Text>Change settings from add activity page and some state to it :)</Text>;
    }

    const onSubmit: SubmitHandler<FormOutput> = async (data): Promise<void> => {
        if (stateFromAddActivity.execute) {
            await changeGoals(stateFromAddActivity.execute, data.newValue);
            navigate("/infomainpage");
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.buttons}>
                <Link to="/onepageinfo" state={{ id: stateFromAddActivity.id }} style={[styles.button, { backgroundColor: "#ed3277" }]} underlayColor="#db5888">
                    <Text color="white">Cancel</Text>
                </Link>

            </View>

            <View style={styles.form}>
                <View>
                    <Text>
                        You are Changing Goals of:
                        <Text fontWeight="bold">
                            {" "}
                            {stateFromAddActivity.change}
                        </Text>
                    </Text>
                    <Text style={{ marginTop: 2 }}>
                        Current Goal is:
                        <Text fontWeight="bold">
                            {" "}
                            {stateFromAddActivity.currentValue}
                        </Text>
                    </Text>
                </View>

                {errors.newValue && <Text style={[styles.error, { marginVertical: 4 }]}>{errors.newValue.message}</Text>}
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
                            keyboardType="decimal-pad"
                        />
                    )}
                />
                <Pressable onPress={() => { void handleSubmit(onSubmit)(); }} style={[styles.button, { backgroundColor: "#5a78f2" }]}>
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
        borderWidth: theme.borders.borderWidth,
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        backgroundColor: theme.colors.BoxBackground,
        padding: 15,
        marginTop: 8,
    },
    error: {
        color: "red",
        marginTop: 5,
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
        borderColor: theme.borders.borderColor,
        borderRadius: theme.borders.borderRadius,
        padding: 15,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
    },
});

export default GoalsOneSetting;
