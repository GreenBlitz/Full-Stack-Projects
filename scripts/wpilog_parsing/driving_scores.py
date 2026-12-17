import math

import util
from wpilog import WpiLog

SECONDS_PER_CYCLE = 0.02
JOYSTICK_AXIS_VALUES_SIGNAL_NAME = "/DriverStation/Joystick0/AxisValues"
SWERVE_VELOCITY_MAGNITUDES_SIGNAL_NAME = "RealOutputs/Subsystems/Swerve/Velocity/Magnitude"
SWERVE_VELOCITY_ANGLES_SIGNAL_NAME = "RealOutputs/Subsystems/Swerve/Velocity/Rotation"
LEFT_X_AXIS_VALUE_INDEX = 0
LEFT_Y_AXIS_VALUE_INDEX = 1
RIGHT_X_AXIS_VALUE_INDEX = 4
MAXIMUM_JOYSTICK_NORM_SPEED = 10
MAXIMUM_JOYSTICK_ANGLE_SPEED = 10
MAXIMUM_ROBOT_NORM_ACCELERATION = 3
MAXIMUM_ROBOT_ANGLE_ACCELERATION = 3
MINIMUM_STILL_JOYSTICK_NORM = 0.07


def get_driving_scores_JSON(log: WpiLog):
    return {
        "timeStillSeconds": time_still_seconds(log),
        "joystickNormSpeedPeaks": joystick_norm_speed_peaks(log),
        "joystickAngularSpeedPeaks": joystick_angular_speed_peaks(log),
        "swerveNormVelocityPeaks": swerve_norm_velocity_peaks(log),
        "swerveAngularVelocityPeaks": swerve_angular_acceleration_peaks(log)
    }


def time_still_seconds(log: WpiLog):
    joystick_axis_values_signal = log.get(JOYSTICK_AXIS_VALUES_SIGNAL_NAME)
    left_joystick_norm_signal = (
        util.getJoystickNorm("left joystick norm", joystick_axis_values_signal, LEFT_X_AXIS_VALUE_INDEX,
                             LEFT_Y_AXIS_VALUE_INDEX))
    cycles_still_counter = 0
    for left_joystick_norm, axis_values in zip(left_joystick_norm_signal, joystick_axis_values_signal):
        if ((util.isTeleopAtTimestamp(axis_values.timestampSeconds, log)) and (
                math.fabs(left_joystick_norm.value) < MINIMUM_STILL_JOYSTICK_NORM)
                and (math.fabs(axis_values.value[RIGHT_X_AXIS_VALUE_INDEX]) < MINIMUM_STILL_JOYSTICK_NORM)):
            cycles_still_counter += 1
    return cycles_still_counter * SECONDS_PER_CYCLE


def joystick_norm_speed_peaks(log: WpiLog):
    joystick_axis_values_signal = log.get(JOYSTICK_AXIS_VALUES_SIGNAL_NAME)
    joystick_norm_speed_signal = (
        util.getJoystickNorm("joystick norm", joystick_axis_values_signal, LEFT_X_AXIS_VALUE_INDEX,
                             LEFT_Y_AXIS_VALUE_INDEX).differentiate())
    norm_speed_peaks_counter = 0

    for norm_speed in joystick_norm_speed_signal:
        if math.fabs(norm_speed.value) > MAXIMUM_JOYSTICK_NORM_SPEED:
            norm_speed_peaks_counter += 1

    return norm_speed_peaks_counter


def joystick_angular_speed_peaks(log: WpiLog):
    joystick_axis_values_signal = log.get(JOYSTICK_AXIS_VALUES_SIGNAL_NAME)
    joystick_angular_speed_signal = (util.unwrapAngleSignal(
        util.getJoystickAngle("joystick angle", joystick_axis_values_signal, LEFT_X_AXIS_VALUE_INDEX,
                              LEFT_Y_AXIS_VALUE_INDEX)).differentiate())
    angular_speed_peaks_counter = 0

    for angle_speed in joystick_angular_speed_signal:
        if math.fabs(angle_speed.value) > MAXIMUM_JOYSTICK_ANGLE_SPEED:
            angular_speed_peaks_counter += 1

    return angular_speed_peaks_counter


def swerve_norm_velocity_peaks(log: wpilog):
    robot_norm_velocity_signal = log.get(ROBOT_VELOCITY_MAGNITUDES)
    norm_velocity_peaks_counter = 0
    for norm_velocity in robot_norm_velocity_signal:
        if math.fabs(robot_velocity.value) > MAXIMUM_ROBOT_NORM_VELOCITY:
            norm_velocity_peaks_counter += 1
    return norm_velocity_peaks_counter


def swerve_angular_velocity_peaks(log: wpilog):
    robot_angular_velocity_signal = log.get(ROBOT_VELOCITY_ANGLES)
    angular_velocity_peaks_counter = 0
    for angular_velocity in robot_angular_velocity_signal:
        if math.fabs(angular_velocity.value) > MAXIMUM_ROBOT_ANGLE_VELOCITY:
            angular_velocity_peaks_counter += 1
    return angular_velocity_peaks_counter