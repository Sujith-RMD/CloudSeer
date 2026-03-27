import boto3

ec2 = boto3.client('ec2')

def stop_instance(instance_id):
    ec2.stop_instances(InstanceIds=[instance_id])
    return {"status": "stopped", "instance_id": instance_id}